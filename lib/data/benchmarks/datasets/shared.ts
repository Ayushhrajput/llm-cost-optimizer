import type { BenchmarkCase, BenchmarkCheck } from "../types";

export function makeCases(
  taskType: BenchmarkCase["taskType"],
  rows: Array<{ id: string; input: string; criteria: string[]; checks: BenchmarkCheck[]; expectedOutput?: string }>,
): BenchmarkCase[] {
  return rows.map((row) => ({
    id: row.id,
    taskType,
    input: row.input,
    expectedOutput: row.expectedOutput,
    evaluationCriteria: row.criteria,
    checks: row.checks,
    weight: 1,
  }));
}
