import type { Model } from "@/types/model";
import { openaiModels } from "./models/openai";
import { anthropicModels } from "./models/anthropic";
import { geminiModels } from "./models/gemini";
import { applyQualityTiers } from "./benchmarks/qualityTiers";
import type { BenchmarkResult } from "./benchmarks/types";

export const models: Model[] = [...openaiModels, ...anthropicModels, ...geminiModels];

// Static catalog intentionally has no benchmark scores. Load persisted results server-side
// and call applyQualityTiers before making quality-based recommendations.
export const models = applyQualityTiers(models, [] as BenchmarkResult[]);

export const getModelById = (id: string) => models.find((model) => model.id === id);
export const getModelsByProvider = (provider: string) =>
  models.filter((model) => model.provider.toLowerCase() === provider.toLowerCase());
