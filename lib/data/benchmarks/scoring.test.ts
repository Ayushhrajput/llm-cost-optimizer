import { describe, expect, it } from "vitest";
import { scoreBenchmarkCase, aggregateScores } from "./scoring";
import type { BenchmarkCase } from "./types";

const sample: BenchmarkCase = {
  id: "test-1",
  taskType: "chat",
  input: "Explain TLS.",
  evaluationCriteria: ["mentions encryption", "mentions certificates"],
  checks: [
    { type: "contains", value: "encryption" },
    { type: "contains", value: "certificate" },
    { type: "not_contains", value: "plaintext password" },
  ],
};

describe("benchmark scoring", () => {
  it("scores deterministic checks", () => {
    expect(scoreBenchmarkCase(sample, "TLS uses encryption and certificates.").score).toBe(100);
  });

  it("penalizes missing checks", () => {
    expect(scoreBenchmarkCase(sample, "TLS uses encryption.").score).toBeCloseTo(66.666, 2);
  });

  it("rejects empty aggregation", () => {
    expect(() => aggregateScores([])).toThrow();
  });
});
