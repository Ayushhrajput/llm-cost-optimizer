import "server-only";
import type { ProviderAdapter } from "./types";
import { postJson } from "./http";

export const geminiAdapter: ProviderAdapter = {
  async generate({ modelId, prompt, maxOutputTokens, timeoutMs }) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY is not configured.");

    if (modelId.startsWith("gemini-4-")) {
      const { data, latencyMs } = await postJson(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        { "x-goog-api-key": key },
        { model: modelId, input: prompt, store: false, generation_config: { max_output_tokens: maxOutputTokens, thinking_level: "low" } },
        timeoutMs,
      );
      const text = data.output_text ?? data.steps
        ?.filter((step: any) => step.type === "model_output")
        .flatMap((step: any) => step.content ?? [])
        .filter((part: any) => part.type === "text")
        .map((part: any) => part.text ?? "")
        .join("\n") ?? "";
      if (!text) throw new Error("Gemini Interactions response contained no output text.");
      return {
        text,
        latencyMs,
        inputTokens: data.usage?.total_input_tokens ?? data.usage?.input_tokens,
        outputTokens: data.usage?.total_output_tokens ?? data.usage?.output_tokens,
      };
    }

    const { data, latencyMs } = await postJson(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`,
      { "x-goog-api-key": key },
      { contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens } },
      timeoutMs,
    );
    const text = data.candidates?.[0]?.content?.parts?.map((part: any) => part.text ?? "").join("\n") ?? "";
    if (!text) throw new Error("Gemini response contained no output text.");
    return {
      text,
      latencyMs,
      inputTokens: data.usageMetadata?.promptTokenCount,
      outputTokens: data.usageMetadata?.candidatesTokenCount,
    };
  },
};
