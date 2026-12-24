import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/supabase";
import type { BenchmarkResult } from "./types";

export async function getBenchmarkResults(): Promise<BenchmarkResult[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("benchmark_results")
    .select("model_id,provider,task_type,benchmark_version,score,sample_size,pass_rate,average_latency_ms,evaluated_at,source");

  if (error) throw new Error(`Could not load benchmark results: ${error.message}`);

  return (data ?? []).map((row) => ({
    modelId: row.model_id,
    provider: row.provider,
    taskType: row.task_type,
    benchmarkVersion: row.benchmark_version,
    score: Number(row.score),
    sampleSize: row.sample_size,
    passRate: Number(row.pass_rate),
    averageLatencyMs: row.average_latency_ms,
    evaluatedAt: row.evaluated_at,
    source: row.source,
  }));
}
