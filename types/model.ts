import type { ModelPricing } from "./pricing";

export type QualityTier =
  | "frontier"
  | "mid-tier"
  | "small";

export type TaskType =
  | "chat"
  | "classification-extraction"
  | "summarisation"
  | "code-generation"
  | "rag-qa"
  | "agentic";

export interface ModelCapabilities {
  textInput: boolean;
  imageInput: boolean;
  audioInput: boolean;
  videoInput: boolean;
  textOutput: boolean;
  reasoning: boolean;
  functionCalling: boolean;
  structuredOutputs: boolean;
}

export interface ModelQuality {
  taskType: TaskType;
  tier: QualityTier;
  source: string;
  lastEvaluated: string;
}

export type Provider = "openai" | "anthropic" | "gemini";
export interface Model {
  id: string;
  name: string;
  provider: Provider;

  description?: string;

  contextWindow: number;
  maxOutputTokens: number;

  capabilities: ModelCapabilities;

  pricing: ModelPricing;

  qualityTiers: ModelQuality[];
}
