import { describe, expect, it } from "vitest";
import { applyQualityTiers } from "./qualityTiers";
import { BENCHMARK_VERSION } from "./thresholds";
import type { Model } from "@/types/model";
import type { BenchmarkResult } from "./types";

const model = {
  id: "model-a", name: "Model A", provider: "openai",
  contextWindow: 1000, maxOutputTokens: 100,
  capabilities: {
    textInput: true, imageInput: false, audioInput: false, videoInput: false,
    textOutput: true, reasoning: true, functionCalling: false, structuredOutputs: false,
  },
  pricing: {
    currency: "USD", unit: "USD_PER_MILLION_TOKENS",
    standard: { input: 1, output: 2 },
    caching: { mode: "implicit", cachedInput: 0.5 },
    metadata: { source: "https://example.com", lastVerified: "2026-12-24" },
  },
  qualityTiers: [],
} satisfies Model;

const result: BenchmarkResult = {
  modelId: "model-a", provider: "openai", taskType: "chat",
  benchmarkVersion: BENCHMARK_VERSION, score: 90, sampleSize: 10,
  passRate: 0.8, averageLatencyMs: 100, evaluatedAt: "2026-12-24T00:00:00.000Z",
  source: "test",
};

describe("applyQualityTiers", () => {
  it("assigns a tier from a valid, sufficiently sampled result", () => {
    expect(applyQualityTiers([model], [result])[0].qualityTiers[0]?.tier).toBe("frontier");
  });

  it("ignores undersampled and mismatched-version results", () => {
    const invalid = [
      { ...result, sampleSize: 9 },
      { ...result, benchmarkVersion: "old-version" },
    ];
    expect(applyQualityTiers([model], invalid)[0].qualityTiers).toEqual([]);
  });
});
