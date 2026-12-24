import "server-only";
import type { ProviderAdapter } from "./types";
import { postJson } from "./http";

export const openAIAdapter: ProviderAdapter = {
  async generate({ modelId, prompt, maxOutputTokens, timeoutMs }) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY is not configured.");

    const { data, latencyMs } = await postJson(
      "https://api.openai.com/v1/responses",
      { authorization: `Bearer ${key}` },
      { model: modelId, input: prompt, max_output_tokens: maxOutputTokens },
      timeoutMs,
    );

    const text = data.output_text ?? data.output?.flatMap((item: any) =>
      item.content?.filter((part: any) => part.type === "output_text").map((part: any) => part.text) ?? []
    ).join("\n") ?? "";

    if (!text) throw new Error("OpenAI response contained no output text.");
    return {
      text, latencyMs,
      inputTokens: data.usage?.input_tokens,
      outputTokens: data.usage?.output_tokens,
    };
  },
};
