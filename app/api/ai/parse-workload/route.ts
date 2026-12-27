import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { z } from "zod";
import { workloadSchema } from "@/lib/schemas/workloadSchema";
import { intakeOutputSchema } from "@/lib/schemas/intakeSchema";
import { models } from "@/lib/data/models";
import {
  WORKLOAD_INTAKE_PROMPT,
  WORKLOAD_INTAKE_USER_PROMPT,
} from "@/lib/ai/prompts/workload";


const bodySchema = z.object({
  description: z.string().trim().min(20).max(6000),
});

const outputSchema = intakeOutputSchema;

const GEMINI_MODEL = "gemini-3.8-flash";
const GEMINI_TIMEOUT_MS = 12_000;

const geminiResponseSchema = {
  type: "OBJECT",
  properties: {
    lines: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          provider: { type: "STRING" },
          modelId: { type: "STRING" },
          requestsPerMonth: { type: "INTEGER" },
          inputTokens: { type: "INTEGER" },
          outputTokens: { type: "INTEGER" },
          taskType: {
            type: "STRING",
            enum: [
              "chat",
              "classification-extraction",
              "summarisation",
              "code-generation",
              "rag-qa",
              "agentic",
            ],
          },
          qualityRequirement: {
            type: "STRING",
            enum: [
              "must-stay-frontier",
              "good-enough",
              "cheapest-that-works",
            ],
          },
          repeatedPrefixShare: { type: "NUMBER" },
          batchEligibleShare: { type: "NUMBER" },
          inferredFields: {
            type: "ARRAY",
            items: { type: "STRING" },
          },
        },
        required: [
          "provider",
          "modelId",
          "requestsPerMonth",
          "inputTokens",
          "outputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedPrefixShare",
          "batchEligibleShare",
          "inferredFields",
        ],
      },
    },
  },
  required: ["lines"],
};

async function enforceBudget(ip: string): Promise<boolean> {
  if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    throw new Error("Distributed intake rate limiting is not configured.");
  }

  const redis = Redis.fromEnv();
  const minute = Math.floor(Date.now() / 60_000);
  const ipKey = `intake:ip:${ip}:${minute}`;
  const ipCount = await redis.incr(ipKey);

  if (ipCount === 1) await redis.expire(ipKey, 70);
  if (ipCount > 3) return false;

  const day = new Date().toISOString().slice(0, 10);
  const dailyKey = `intake:global:${day}`;
  const dailyCount = await redis.incr(dailyKey);

  if (dailyCount === 1) await redis.expire(dailyKey, 90_000);
  if (dailyCount > 50) return false;

  // Reserve an application-level allowance before calling the model.
  // This is a request budget guard, not a statement of Google's actual price.
  const budgetKey = `intake:budget-cents:${day}`;
  const reservedCents = await redis.incrby(budgetKey, 10);

  if (reservedCents === 10) await redis.expire(budgetKey, 90_000);
  return reservedCents <= 500;
}

function parseQuantity(text: string, pattern: RegExp, fallback: number) {
  const match = text.match(pattern);
  if (!match) return fallback;

  const value = Number(match[1].replace(/,/g, ""));
  const suffix = (match[2] || "").toLowerCase();
  const multiplier = suffix === "k" ? 1_000 : suffix === "m" ? 1_000_000 : 1;

  return Math.max(1, Math.round(value * multiplier));
}

function fallbackDraft(description: string) {
  const lower = description.toLowerCase();
  const requestPattern =
    /(\d[\d,]*(?:\.\d+)?)\s*(k|m)?\s*(?:requests?|calls?|chats?|tickets?|messages?)\b/gi;
  const requestMatches = [...description.matchAll(requestPattern)].slice(0, 10);

  const inputMatch =
    description.match(
      /(?:prompt|input)[^\d]{0,24}(\d[\d,]*(?:\.\d+)?)\s*(k|m)?\s*tokens?/i,
    ) ??
    description.match(
      /(\d[\d,]*(?:\.\d+)?)\s*(k|m)?\s*(?:input\s*)?tokens?\s*(?:per\s*request|per\s*prompt|average\s*prompt)/i,
    );

  const outputMatch =
    description.match(
      /(?:response|output)[^\d]{0,24}(\d[\d,]*(?:\.\d+)?)\s*(k|m)?\s*tokens?/i,
    ) ??
    description.match(
      /(\d[\d,]*(?:\.\d+)?)\s*(k|m)?\s*output\s*tokens?/i,
    ) ??
    description.match(
      /(\d[\d,]*(?:\.\d+)?)\s*(k|m)?\s*tokens?\s*(?:per\s*response|average\s*response)/i,
    );

  const inputTokens = inputMatch
    ? parseQuantity(inputMatch[0], /(\d[\d,]*(?:\.\d+)?)\s*(k|m)?/i, 1_500)
    : 1_500;
  const outputTokens = outputMatch
    ? parseQuantity(outputMatch[0], /(\d[\d,]*(?:\.\d+)?)\s*(k|m)?/i, 300)
    : 300;

  const prefix = description.match(
    /(\d{1,3})\s*%\s*(?:of\s*)?(?:the\s*)?(?:prompt|input|context|prefix)/i,
  );
  const batch = description.match(
    /(\d{1,3})\s*%\s*(?:of\s*)?(?:requests?|traffic|jobs).{0,35}(?:batch|wait|async)/i,
  );

  const inferProvider = (text: string) => {
    const value = text.toLowerCase();
    return value.includes("claude") || value.includes("anthropic")
      ? "anthropic"
      : value.includes("gemini") || value.includes("google")
        ? "gemini"
        : value.includes("mistral")
          ? "mistral"
          : value.includes("deepseek")
            ? "deepseek"
            : value.includes("groq") ||
                value.includes("llama") ||
                value.includes("gpt-oss")
              ? "groq"
              : "openai";
  };

  const detectTask = (text: string) => {
    const value = text.toLowerCase();
    if (/classif|extract|tag|ticket/.test(value))
      return "classification-extraction";
    if (/summar/.test(value)) return "summarisation";
    if (/code|programming|developer/.test(value)) return "code-generation";
    if (/rag|knowledge base|retriev/.test(value)) return "rag-qa";
    if (/agent|multi-step|workflow/.test(value)) return "agentic";
    return "chat";
  };

  const matches = requestMatches.length ? requestMatches : [null];
  const lines = matches.map((match, index) => {
    const matchIndex = match?.index ?? 0;
    const left = description.slice(Math.max(0, matchIndex - 180), matchIndex);
    const afterMatch = description.slice(
      matchIndex + (match?.[0].length ?? 0),
    );
    const nextBoundary = afterMatch.search(/[,;\n.]|\band\b/i);
    const rightLength =
      (match?.[0].length ?? 0) +
      (nextBoundary < 0 ? 100 : nextBoundary);
    const right = description.slice(matchIndex, matchIndex + rightLength);
    const leftParts = left.split(/[,;\n]|\band\b/i).filter(Boolean);
    const context = [...leftParts.slice(-2), right].join(" ");
    const segment = context || description;

    const providerWasNamed =
      /claude|anthropic|gemini|google|mistral|deepseek|groq|llama|gpt/i.test(
        segment,
      );
    const provider = inferProvider(providerWasNamed ? segment : description);
    const matchedModel = models.find(
      (model) =>
        segment.toLowerCase().includes(model.id.toLowerCase()) ||
        segment.toLowerCase().includes(model.name.toLowerCase()),
    );
    const model =
      matchedModel ??
      models.find((item) => item.provider === provider) ??
      models[0];

    const taskWasDetected =
      /classif|extract|tag|ticket|summar|code|programming|developer|rag|knowledge base|retriev|agent|multi-step|workflow|chat|assistant|support bot|conversation/i.test(
        segment,
      );
    const qualityWasDetected =
      /frontier|good[\s-]*enough|good quality|acceptable quality|cheapest|lowest cost/i.test(
        lower,
      );

    const inferredFields = [
      ...(!match ? ["requestsPerMonth"] : []),
      ...(!inputMatch ? ["inputTokens"] : []),
      ...(!outputMatch ? ["outputTokens"] : []),
      ...(!providerWasNamed ? ["provider"] : []),
      ...(!matchedModel ? ["modelId"] : []),
      ...(!taskWasDetected ? ["taskType"] : []),
      ...(!qualityWasDetected ? ["qualityRequirement"] : []),
      ...(!prefix ? ["repeatedPrefixShare"] : []),
      ...(!batch ? ["batchEligibleShare"] : []),
    ];

    return {
      id: `workload-${Date.now()}-${index}`,
      provider: model.provider,
      modelId: model.id,
      requestsPerMonth: match
        ? parseQuantity(
            match[0],
            /(\d[\d,]*(?:\.\d+)?)\s*(k|m)?/i,
            40_000,
          )
        : 40_000,
      inputTokens,
      outputTokens,
      taskType: detectTask(segment),
      qualityRequirement: lower.includes("frontier")
        ? "must-stay-frontier"
        : lower.includes("cheapest") || lower.includes("lowest cost")
          ? "cheapest-that-works"
          : "good-enough",
      repeatedPrefixShare: prefix ? Number(prefix[1]) / 100 : 0,
      batchEligibleShare: batch ? Number(batch[1]) / 100 : 0,
      inferredFields,
    };
  });

  return { lines };
}

function normalizeDraft(draft: z.infer<typeof outputSchema>) {
  const lines = draft.lines.map((line, index) => {
    const matched = models.find((model) => model.id === line.modelId);
    const provider =
      matched?.provider ??
      (models.some((model) => model.provider === line.provider)
        ? line.provider!
        : "openai");
    const fallback =
      models.find((model) => model.provider === provider) ?? models[0];

    return {
      id: `workload-${Date.now()}-${index}`,
      modelId: matched?.id ?? fallback.id,
      provider: matched?.provider ?? fallback.provider,
      requestsPerMonth: line.requestsPerMonth,
      inputTokens: line.inputTokens,
      outputTokens: line.outputTokens,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      repeatedPrefixShare: line.repeatedPrefixShare,
      batchEligibleShare: line.batchEligibleShare,
      cacheDuration:
        (matched?.provider ?? fallback.provider) === "anthropic" ? "5m" : "30m",
    };
  });

  const valid = workloadSchema.safeParse({ lines });
  if (!valid.success) {
    console.error("Workload validation failed:", valid.error.flatten());
    throw new Error("The extracted draft failed workload validation.");
  }

  const inferredFields = [
    ...new Set(
      draft.lines.flatMap((line) => [
        ...line.inferredFields,
        ...(!models.some((model) => model.id === line.modelId)
          ? ["modelId"]
          : []),
        ...(!models.some((model) => model.provider === line.provider)
          ? ["provider"]
          : []),
      ]),
    ),
  ];

  return { data: valid.data, inferredFields };
}

async function requestGemini(prompt: string, apiKey: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    GEMINI_TIMEOUT_MS,
  );

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: new Headers({
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        }),
        body: JSON.stringify({
          model: GEMINI_MODEL,
          input: prompt,
          store: false,
          // The REST API can stream by default. This route expects one JSON response.
          stream: false,
          generation_config: {
            max_output_tokens: 1800,
          },
          response_format: [
            {
              type: "text",
              mime_type: "application/json",
              schema: geminiResponseSchema,
            },
          ],
        }),
        signal: controller.signal,
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const providerError = await response.text();
      console.error(
        `Gemini workload intake failed (${response.status}):`,
        providerError.slice(0, 1500),
      );
      throw new Error(`Gemini API returned HTTP ${response.status}.`);
    }

    const interaction = (await response.json()) as {
      output_text?: string;
      steps?: Array<{
        type?: string;
        content?: Array<{ type?: string; text?: string }>;
      }>;
    };

    const content =
      interaction.output_text ??
      interaction.steps
        ?.filter((step) => step.type === "model_output")
        .flatMap((step) => step.content ?? [])
        .filter((part) => part.type === "text")
        .map((part) => part.text ?? "")
        .join("\n");

    if (!content?.trim()) {
      console.error("Gemini returned an unexpected response:", interaction);
      throw new Error("Gemini returned an empty extraction response.");
    }

    return content;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Gemini request timed out after ${GEMINI_TIMEOUT_MS}ms.`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 25_000) {
    return NextResponse.json(
      { error: "Request body is too large." },
      { status: 413 },
    );
  }

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Description must be between 20 and 6,000 characters." },
      { status: 400 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const geminiApiKey = process.env.GEMINI_API_KEY;
  let allowAI = false;

  if (!geminiApiKey) {
    console.error("Gemini intake: GEMINI_API_KEY is missing.");
  } else if (
    !process.env.UPSTASH_REDIS_REST_URL ||
    !process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    console.error("Gemini intake: Upstash Redis configuration is missing.");
  } else {
    try {
      allowAI = await enforceBudget(ip);
      if (!allowAI) {
        console.warn(
          "Gemini intake: request blocked by the IP, daily, or application budget limit.",
        );
      }
    } catch (error) {
      console.error("Gemini intake: Redis budget check failed:", error);
    }
  }

  if (allowAI && geminiApiKey) {
    try {
      const systemPrompt = WORKLOAD_INTAKE_PROMPT.replace(
        "{{catalog}}",
        models
          .map((model) => `${model.provider}:${model.id} (${model.name})`)
          .join("; "),
      );
      const prompt = `${systemPrompt}\n\n${WORKLOAD_INTAKE_USER_PROMPT(
        parsed.data.description,
      )}`;

      const content = await requestGemini(prompt, geminiApiKey);
      let json: unknown;

      try {
        json = JSON.parse(content);
      } catch {
        console.error("Gemini returned non-JSON output:", content.slice(0, 1000));
        throw new Error("Gemini returned invalid JSON.");
      }

      const decoded = outputSchema.safeParse(json);
      if (!decoded.success) {
        console.error(
          "Gemini output schema validation failed:",
          decoded.error.flatten(),
        );
        throw new Error("Gemini output did not match the expected schema.");
      }

      return NextResponse.json({
        success: true,
        ...normalizeDraft(decoded.data),
        source: "ai",
      });
    } catch (error) {
      console.error("Gemini intake fallback:", error);
      // Continue with a deterministic draft so the manual form remains usable.
    }
  }

  try {
    const fallback = fallbackDraft(parsed.data.description);
    const decoded = outputSchema.safeParse(fallback);

    if (!decoded.success) {
      console.error(
        "Fallback output schema validation failed:",
        decoded.error.flatten(),
      );
      throw new Error("Could not create a safe draft from this description.");
    }

    return NextResponse.json({
      success: true,
      ...normalizeDraft(decoded.data),
      source: "fallback",
      message:
        "AI extraction is unavailable right now. We created a basic draft from recognizable values; review every inferred field before running the analysis.",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not extract this workload. Continue with the manual form.",
      },
      { status: 422 },
    );
  }
}