import type { TaskType, QualityTier } from "./model";

export interface WorkloadLine {
  id: string;

  modelId: string;
  provider: string;

  requestsPerMonth: number;

  inputTokens: number;
  outputTokens: number;

  taskType: TaskType;
  qualityRequirement:
    | "must-stay-frontier"
    | "good-enough"
    | "cheapest-that-works";

  repeatedPrefixShare: number;

  batchEligibleShare: number;
}

export interface Workload {
  lines: WorkloadLine[];
}