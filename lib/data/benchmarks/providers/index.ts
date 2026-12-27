import type { ProviderAdapter } from "./types";
import { openAIAdapter } from "./openai";
import { anthropicAdapter } from "./anthropic";
import { geminiAdapter } from "./gemini";
import { mistralAdapter } from "./mistral";
import { deepseekAdapter } from "./deepseek";
import { groqAdapter } from "./groq";

export const providerAdapters: Record<string, ProviderAdapter> = {
  openai: openAIAdapter,
  anthropic: anthropicAdapter,
  gemini: geminiAdapter,
  mistral: mistralAdapter,
  deepseek: deepseekAdapter,
  groq: groqAdapter,
};

export function normalizeProvider(provider: string): keyof typeof providerAdapters {
  const value = provider.toLowerCase();
  if (value === "google" || value === "gemini") return "gemini";
  if (value in providerAdapters) return value as keyof typeof providerAdapters;
  throw new Error(`Unsupported benchmark provider: ${provider}`);
}
