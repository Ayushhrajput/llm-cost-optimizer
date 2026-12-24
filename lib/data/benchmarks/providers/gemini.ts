import "server-only";
import type { ProviderAdapter } from "./types";
import { postJson } from "./http";

export const geminiAdapter: ProviderAdapter = {
  async generate({ modelId, prompt, maxOutputTokens, timeoutMs }) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY is not configured.");

    const { data, latencyMs } = await postJson(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`,
      { "x-goog-api-key": key },
      { contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens } },
      timeoutMs,
    );

    const text = data.candidates?.[0]?.content?.parts?.map((part: any) => part.text ?? "").join("\n") ?? "";
    if (!text) throw new Error("Gemini response contained no output text.");
    return {
      text, latencyMs,
      inputTokens: data.usageMetadata?.promptTokenCount,
      outputTokens: data.usageMetadata?.candidatesTokenCount,
    };
  },
};
