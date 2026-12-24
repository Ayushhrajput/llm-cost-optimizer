import type { TaskType, QualityTier, Provider } from "@/types/model";

export type BenchmarkCheck =
  | { type: "contains"; value: string }
  | { type: "not_contains"; value: string }
  | { type: "regex"; value: string };

export interface BenchmarkCase {
  id: string;
  taskType: TaskType;
  input: string;
  expectedOutput?: string;
  evaluationCriteria: string[];
  checks: BenchmarkCheck[];
  weight?: number;
}
export interface BenchmarkResult {
  id?: string;
  modelId: string;
  provider: Provider;
  taskType: TaskType;
  benchmarkVersion: string;
  score: number;
  sampleSize: number;
  passRate: number;
  averageLatencyMs: number;
  evaluatedAt: string;
  source: string;
}
export interface ProviderGeneration {
  text: string;
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
}

export interface BenchmarkModel {
  id: string;
  provider: Provider;
}



export interface ModelQualityResult {
  taskType: TaskType;
  tier: QualityTier;
  score: number;
  source: string;
}
