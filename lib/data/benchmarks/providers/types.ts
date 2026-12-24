import type { ProviderGeneration } from "../types";

export interface GenerateInput {
  modelId: string;
  prompt: string;
  maxOutputTokens: number;
  timeoutMs?: number;
}

export interface ProviderAdapter {
  generate(input: GenerateInput): Promise<ProviderGeneration>;
}
