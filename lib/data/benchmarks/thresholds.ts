import type { QualityTier } from "@/types/model";

export const BENCHMARK_VERSION = "tokenwise-2026-12-v1";
export const QUALITY_THRESHOLDS: Record<QualityTier, number> = {
  frontier: 85,
  "mid-tier": 70,
  small: 55,
};

// A task needs at least 30 evaluated cases before it can influence routing.
export const MINIMUM_SAMPLE_SIZE = 10;

export function getQualityTier(score: number): QualityTier | null {
  if (!Number.isFinite(score) || score < 0 || score > 100) return null;
  if (score >= QUALITY_THRESHOLDS.frontier) return "frontier";
  if (score >= QUALITY_THRESHOLDS["mid-tier"]) return "mid-tier";
  if (score >= QUALITY_THRESHOLDS.small) return "small";
  return null;
}
