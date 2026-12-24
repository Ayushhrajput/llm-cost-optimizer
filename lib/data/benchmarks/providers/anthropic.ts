import "server-only";
import type { ProviderAdapter } from "./types";
import { postJson } from "./http";

export const anthropicAdapter: ProviderAdapter = {
  async generate({ modelId, prompt, maxOutputTokens, timeoutMs }) {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("ANTHROPIC_API_KEY is not configured.");

    const { data, latencyMs } = await postJson(
      "https://api.anthropic.com/v1/messages",
      { "x-api-key": key, "anthropic-version": "2023-06-01" },
      { model: modelId, max_tokens: maxOutputTokens, messages: [{ role: "user", content: prompt }] },
      timeoutMs,
    );

    const text = (data.content ?? []).filter((part: any) => part.type === "text").map((part: any) => part.text).join("\n");
    if (!text) throw new Error("Anthropic response contained no output text.");
    return { text, latencyMs, inputTokens: data.usage?.input_tokens, outputTokens: data.usage?.output_tokens };
  },
};
