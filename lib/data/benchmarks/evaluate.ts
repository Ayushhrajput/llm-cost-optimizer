import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/supabase";
import { models } from "../models";
import { benchmarkDatasets } from "./datasets";
import { BENCHMARK_VERSION } from "./thresholds";
import { scoreBenchmarkCase, aggregateScores } from "./scoring";
import { normalizeProvider, providerAdapters } from "./providers";
import type { BenchmarkResult, BenchmarkModel} from "./types";

import type { TaskType, Provider } from "@/types/model";

export async function evaluateModelTask(modelId: string, taskType: TaskType): Promise<BenchmarkResult> {
  const model = models.find((item) => item.id === modelId);
  if (!model) throw new Error(`Unknown model id: ${modelId}`);

  const provider: Provider = model.provider;
  const adapter = providerAdapters[provider];
  if (!adapter) {
    throw new Error(`Live benchmark adapter for ${provider} is not configured. Normal recommendations use published benchmark evidence and require no provider API key.`);
  }
  const cases = benchmarkDatasets[taskType];
  if (!cases?.length) throw new Error(`No benchmark cases for task: ${taskType}`);

  const scores: number[] = [];
  const latencies: number[] = [];

  
  for (const benchmarkCase of cases) {
    const generation = await adapter.generate({
      modelId: model.id,
      prompt: benchmarkCase.input,
      maxOutputTokens: Math.min(model.maxOutputTokens, 2048),
    });
    scores.push(scoreBenchmarkCase(benchmarkCase, generation.text).score);
    latencies.push(generation.latencyMs);
  }



  

  const result: BenchmarkResult = {
    modelId: model.id,
    provider,
    taskType,
    benchmarkVersion: BENCHMARK_VERSION,
    score: Number(aggregateScores(scores).toFixed(2)),
    sampleSize: cases.length,
    passRate: Number((scores.filter((score) => score === 100).length / scores.length).toFixed(4)),
    averageLatencyMs: Math.round(latencies.reduce((sum, value) => sum + value, 0) / latencies.length),
    evaluatedAt: new Date().toISOString(),
    source: "tokenwise-deterministic-checks",
  };

  const { error } = await getSupabaseAdmin()
    .from("benchmark_results")
    .upsert({
      model_id: result.modelId,
      provider: result.provider,
      task_type: result.taskType,
      benchmark_version: result.benchmarkVersion,
      score: result.score,
      sample_size: result.sampleSize,
      pass_rate: result.passRate,
      average_latency_ms: result.averageLatencyMs,
      evaluated_at: result.evaluatedAt,
      source: result.source,
    }, { onConflict: "model_id,task_type,benchmark_version" });

  if (error) throw new Error(`Could not persist benchmark result: ${error.message}`);
  return result;
}

export async function evaluateModels(
  modelIds: string[],
  taskTypes: TaskType[],
): Promise<BenchmarkResult[]> {
  const results: BenchmarkResult[] = [];
  for (const modelId of modelIds) {
    for (const taskType of taskTypes) {
      results.push(await evaluateModelTask(modelId, taskType));
    }
  }
  return results;
}
