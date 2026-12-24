import type { TaskType } from "./model";

export type QualityRequirement =
  | "must-stay-frontier"
  | "good-enough"
  | "cheapest-that-works";

export interface WorkloadLine {
  id: string;
  modelId: string;
  provider: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchEligibleShare: number;
  cacheWriteShare?: number;
  cacheDuration?: string;
}

export interface Workload {
  lines: WorkloadLine[];
}
