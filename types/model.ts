import type { ModelPricing } from "./pricing";

export interface Model {
  id: string;
  name: string;
  provider: string;

  description?: string;

  pricing: ModelPricing;

  qualityTiers: {
    taskType: TaskType;
    tier: QualityTier;
    source: string;
  }[];
}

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