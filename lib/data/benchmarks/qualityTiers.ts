import type { Model } from "@/types/model";
import type { BenchmarkResult } from "./types";
import { BENCHMARK_VERSION, getQualityTier, MINIMUM_SAMPLE_SIZE } from "./thresholds";

export function applyQualityTiers(models: Model[], results: BenchmarkResult[]): Model[] {
  return models.map((model) => {
    const latestByTask = new Map<string, BenchmarkResult>();

    for (const result of results) {
      if (result.modelId !== model.id || result.benchmarkVersion !== BENCHMARK_VERSION) continue;
      if (!Number.isFinite(result.score) || result.score < 0 || result.score > 100) continue;
      if (!Number.isInteger(result.sampleSize) || result.sampleSize < MINIMUM_SAMPLE_SIZE) continue;
      if (!Number.isFinite(Date.parse(result.evaluatedAt))) continue;

      const previous = latestByTask.get(result.taskType);
      if (!previous || Date.parse(result.evaluatedAt) > Date.parse(previous.evaluatedAt)) {
        latestByTask.set(result.taskType, result);
      }
    }

    const qualityTiers = [...latestByTask.values()].flatMap((result) => {
      const tier = getQualityTier(result.score);
      return tier ? [{
        taskType: result.taskType,
        tier,
        source: `${result.source}:${result.benchmarkVersion}`,
        lastEvaluated: result.evaluatedAt,
      }] : [];
    });

    return { ...model, qualityTiers };
  });
}
