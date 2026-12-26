import type { Model, TaskType, QualityTier } from "@/types/model";

const tasks: TaskType[] = [
  "chat",
  "classification-extraction",
  "summarisation",
  "code-generation",
  "rag-qa",
  "agentic",
];

const getSpecs = (id: string, provider: Model["provider"]) => {
  if (provider === "gemini")
    return {
      contextWindow: 1_000_000,
      maxOutputTokens: 65_536,
      imageInput: true,
      audioInput: true,
      videoInput: true,
    };

  if (provider === "deepseek")
    return {
      contextWindow: 1_000_000,
      maxOutputTokens: 384_000,
      imageInput: id === "deepseek-flash",
      audioInput: false,
      videoInput: false,
    };

  if (provider === "anthropic")
    return {
      contextWindow: 200_000,
      maxOutputTokens: 64_000,
      imageInput: true,
      audioInput: false,
      videoInput: false,
    };

  if (provider === "openai")
    return {
      contextWindow: 128_000,
      maxOutputTokens: 32_000,
      imageInput: true,
      audioInput: false,
      videoInput: false,
    };

  if (id === "mistral-large-4")
    return {
      contextWindow: 1_000_000,
      maxOutputTokens: 128_000,
      imageInput: true,
      audioInput: false,
      videoInput: false,
    };

  if (id === "mistral-small-4")
    return {
      contextWindow: 256_000,
      maxOutputTokens: 64_000,
      imageInput: true,
      audioInput: false,
      videoInput: false,
    };

  if (provider === "mistral")
    return {
      contextWindow: 128_000,
      maxOutputTokens: 8_192,
      imageInput: false,
      audioInput: false,
      videoInput: false,
    };

  if (provider === "groq")
    return {
      contextWindow: 131_072,
      maxOutputTokens:
        id === "qwen-3-8-27b-groq" ? 16_384 : 65_536,
      imageInput: false,
      audioInput: false,
      videoInput: false,
    };

  return {
    contextWindow: 262_144,
    maxOutputTokens: 16_384,
    imageInput: false,
    audioInput: false,
    videoInput: false,
  };
};

const getCaching = (
  provider: Model["provider"],
  id: string,
  input: number,
  cachedInput: number | undefined
): Model["pricing"]["caching"] => {
  if (cachedInput === undefined)
    return { mode: "none", cachedInput: 0 };

  if (provider === "anthropic")
    return {
      mode: "explicit",
      cachedInput,
      writes: [{ duration: "5m", price: input * 1.25 }],
    };

  if (provider === "openai" && id !== "gpt-5-nano")
    return {
      mode: "explicit",
      cachedInput,
      writes: [
        { duration: "30m", price: input * 1.25 },
        { duration: "12h", price: input * 2.5 },
      ],
    };

  return { mode: "implicit", cachedInput };
};

const mk = (
  id: string,
  name: string,
  provider: Model["provider"],
  input: number,
  output: number,
  cachedInput: number | undefined,
  batchFactor: number | undefined,
  evidence: string,
  note: string,
  publishedIndexScore?: number
): Model & {
  benchmarkEvidence: {
    name: string;
    score?: number;
    version: string;
    url: string;
    note: string;
  };
} => {
  const specs = getSpecs(id, provider);

  return {
    id,
    name,
    provider,
    description: note,
    contextWindow: specs.contextWindow,
    maxOutputTokens: specs.maxOutputTokens,

    capabilities: {
      textInput: true,
      imageInput: specs.imageInput,
      audioInput: specs.audioInput,
      videoInput: specs.videoInput,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",
      standard: { input, output },
      caching: getCaching(provider, id, input, cachedInput),
      ...(batchFactor === undefined
        ? {}
        : {
            batch: {
              input: input * batchFactor,
              output: output * batchFactor,
            },
          }),
      metadata: {
        source: evidence,
        lastVerified: "2026-12-26",
      },
    },

    qualityTiers: tasks.map((task) => ({
      taskType: task,
      tier: (
        publishedIndexScore === undefined
          ? "mid-tier"
          : publishedIndexScore >= 55
            ? "frontier"
            : publishedIndexScore >= 38
              ? "mid-tier"
              : "small"
      ) as QualityTier,
      source:
        publishedIndexScore === undefined
          ? `Provider family heuristic; model reference: ${evidence}`
          : "Artificial Analysis Intelligence Index v5.1.1 (general capability proxy; not task-specific)",
      lastEvaluated:
        publishedIndexScore === undefined
          ? "2026-12-26"
          : "2026-12-18",
    })),

    benchmarkEvidence: {
      name:
        publishedIndexScore === undefined
          ? "Provider documentation (model reference)"
          : "Artificial Analysis Intelligence Index",
      ...(publishedIndexScore === undefined
        ? {}
        : { score: publishedIndexScore }),
      version:
        publishedIndexScore === undefined
          ? "2026-12-26"
          : "v5.1.1",
      url:
        publishedIndexScore === undefined
          ? evidence
          : "https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1",
      note:
        publishedIndexScore === undefined
          ? "No verified public index score captured in this catalog; tier is a conservative provider/model-family heuristic and must not be interpreted as a measured benchmark score."
          : "Published overall index score; this is a general capability signal, not a guarantee for the selected task.",
    },
  };
};

const catalog = [
  mk("gpt-6.3-astra", "GPT-6.3 Astra", "openai", 8, 40, 0.4, 0.5,
    "https://developers.openai.com/api/docs/pricing",
    "Frontier reasoning and complex coding.", 61),

  mk("gpt-6.2-sol", "GPT-6.2 Sol", "openai", 2, 10, 0.1, 0.5,
    "https://developers.openai.com/api/docs/pricing",
    "Balanced high-capability model.", 54),

  mk("gpt-5-nano", "GPT-5 nano", "openai", 0.05, 0.4, 0.005, 0.5,
    "https://openai.com/index/introducing-gpt-5-for-developers/",
    "Small, high-volume tasks."),

  mk("claude-fable-5-2", "Claude Fable 5.2", "anthropic", 8, 40, 0.2, 0.5,
    "https://claude.com/pricing",
    "Long-horizon agentic frontier model.", 62),

  mk("claude-sonnet-5-5", "Claude Sonnet 5.5", "anthropic", 2, 10, 0.1, 0.5,
    "https://claude.com/pricing",
    "Balanced coding and knowledge work.", 52),

  mk("claude-haiku-5-5", "Claude Haiku 5.5", "anthropic", 0.1, 0.5, 0.01, 0.5,
    "https://claude.com/pricing",
    "Fast low-cost model."),

  mk("gemini-4-carbon", "Gemini 4 Carbon", "gemini", 4, 20, 0.2, 0.5,
    "https://cloud.google.com/model-garden/pricing",
    "High-capability model for complex, long-horizon tasks.", 55),

  mk("gemini-4-neon", "Gemini 4 Neon", "gemini", 3, 15, 0.15, undefined,
    "https://cloud.google.com/model-garden/pricing",
    "Frontier model for fast end-to-end task completion.", 59),

  mk("gemini-4-hydrogen", "Gemini 4 Hydrogen", "gemini", 1.5, 7.5, 0.075, undefined,
    "https://cloud.google.com/model-garden/pricing",
    "Efficient model for everyday coding and agentic workflows.", 50),

  mk("gemini-3-1-flash-lite", "Gemini 3.1 Flash-Lite", "gemini", 0.25, 1.5, 0.025, undefined,
    "https://cloud.google.com/model-garden/pricing",
    "Small, cost-efficient model for high-volume workloads."),

  mk("mistral-large-4", "Mistral Large 4", "mistral", 0.7, 2.1, 0.07, 0.5,
    "https://docs.mistral.ai/inference/pricing",
    "Flagship generalist model."),

  mk("mistral-small-4", "Mistral Small 4", "mistral", 0.15, 0.6, 0.015, 0.5,
    "https://docs.mistral.ai/inference/pricing",
    "Mid-tier generalist model."),

  mk("ministral-3-3b", "Ministral 3 3B", "mistral", 0.1, 0.1, 0.01, 0.5,
    "https://docs.mistral.ai/inference/pricing",
    "Small edge-oriented model."),

  mk("deepseek-v4-pro", "DeepSeek V4 Pro", "deepseek", 1.32, 3.96, 0.044, undefined,
    "https://api-docs.deepseek.com/quick_start/pricing/",
    "Peak rate used; off-peak rates can be lower."),

  mk("deepseek-flash", "DeepSeek V4.1 Flash 1214", "deepseek", 0.3, 1.2, 0.006, undefined,
    "https://api-docs.deepseek.com/quick_start/pricing/",
    "Peak rate used; cache-hit rates differ.", 38),

  mk("openai-gpt-oss-120b-groq", "GPT OSS 120B (Groq)", "groq", 0.33, 0.71, undefined, undefined,
    "https://console.groq.com/docs/models",
    "Production open-weight flagship hosted on GroqCloud."),

  mk("qwen-3-8-27b-groq", "Qwen 3.8 27B (Groq Preview)", "groq", 0.80, 4.00, undefined, undefined,
    "https://console.groq.com/docs/models",
    "Preview open-weight model on GroqCloud; availability may change."),

  mk("openai-gpt-oss-20b-groq", "GPT OSS 20B (Groq)", "groq", 0.17, 0.36, undefined, undefined,
    "https://console.groq.com/docs/models",
    "Lower-cost production open-weight model hosted on GroqCloud."),
];


export const models: Model[] = catalog.map((model) => ({
  ...model,

  benchmarkEvidence:
    model.id === "mistral-large-4"
      ? {
          name: "Artificial Analysis Coding Agent Index",
          score: 49.8,
          version: "Mistral Large 4 launch (2026-10-06)",
          url: "https://mistral.ai/news/mistral-large-4/",
          note: "Mistral's launch post reports a 49.8% combined Coding Agent Index score. This is a coding-agent metric, not an overall Intelligence Index score.",
        }
      : model.id === "mistral-small-4"
        ? {
            name: "Mistral Small 4 published evaluation highlights",
            version: "2026-03-16",
            url: "https://mistral.ai/news/mistral-small-4/",
            note: "Mistral reports AA LCR 0.72 and qualitative LiveCodeBench comparisons; no single comparable overall score is captured here.",
          }
        : model.benchmarkEvidence,

  qualityTiers: model.qualityTiers.map((q) => ({
    ...q,

    source:
      model.id === "mistral-large-4"
        ? "Mistral Large 4 launch; Coding Agent Index 49.8%"
        : model.id === "mistral-small-4"
          ? "Mistral Small 4 launch; AA LCR and LiveCodeBench evidence"
          : q.source,

    tier: /gpt-5-nano|claude-haiku-5-5|gemini-3-1-flash-lite|ministral-3-3b|openai-gpt-oss-20b-groq/i.test(
      model.id
    )
      ? "small"
      : /gemini-4-carbon|mistral-large-4|deepseek-v4-pro|openai-gpt-oss-120b-groq/i.test(
            model.id
          )
        ? "frontier"
        : q.tier,
  })),
}));


export const getModelById = (id: string) =>
  models.find((m) => m.id === id);

export const getModelsByProvider = (provider: string) =>
  models.filter(
    (m) => m.provider.toLowerCase() === provider.toLowerCase()
  );
