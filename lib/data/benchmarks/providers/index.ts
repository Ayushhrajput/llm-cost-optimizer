import type { ProviderAdapter } from "./types";
import { openAIAdapter } from "./openai";
import { anthropicAdapter } from "./anthropic";
import { geminiAdapter } from "./gemini";

export const providerAdapters: Record<string, ProviderAdapter> = {
  openai: openAIAdapter,
  anthropic: anthropicAdapter,
  gemini: geminiAdapter,
};

export function normalizeProvider(provider: string): keyof typeof providerAdapters {
  const value = provider.toLowerCase();
  if (value === "google" || value === "gemini") return "gemini";
  if (value === "openai") return "openai";
  if (value === "anthropic") return "anthropic";
  throw new Error(`Unsupported benchmark provider: ${provider}`);
}
