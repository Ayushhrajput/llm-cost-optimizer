import type { BenchmarkCase } from "./types";

export interface CaseScore {
  score: number;
  passed: number;
  total: number;
}

export function scoreBenchmarkCase(
  benchmarkCase: BenchmarkCase,
  output: string,
): CaseScore {
  const normalized = output.toLocaleLowerCase();
  const checks = benchmarkCase.checks;
  if (checks.length === 0) {
    throw new Error(`Benchmark case ${benchmarkCase.id} has no scoring checks.`);
  }

  const passed = checks.filter((check) => {
    if (check.type === "contains") return normalized.includes(check.value.toLocaleLowerCase());
    if (check.type === "not_contains") return !normalized.includes(check.value.toLocaleLowerCase());
    return new RegExp(check.value, "i").test(output);
  }).length;

  return { score: (passed / checks.length) * 100, passed, total: checks.length };
}

export function aggregateScores(scores: number[]): number {
  if (!scores.length) throw new Error("Cannot aggregate an empty score list.");
  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}
