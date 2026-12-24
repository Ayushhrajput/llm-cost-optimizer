import { describe, expect, it } from "vitest";
import { optimizeWorkload } from "./optimizeWorkload";
import type { Model } from "@/types/model";

function createModel(overrides: Partial<Model> = {}): Model {
  return {
    id: "model-a", name: "Model A", provider: "OpenAI",
    contextWindow: 10000, maxOutputTokens: 1000,
    capabilities: {
      textInput: true, imageInput: false, audioInput: false, videoInput: false,
      textOutput: true, reasoning: true, functionCalling: false, structuredOutputs: false,
    },
    pricing: {
      currency: "USD", unit: "USD_PER_MILLION_TOKENS",
      standard: { input: 10, output: 20 },
      caching: {
        mode: "explicit", cachedInput: 2,
        writes: [{ duration: "5m", price: 12 }],
      },
      batch: { input: 5, output: 10 },
      metadata: { source: "https://example.com", lastVerified: "2026-12-24" },
    },
    qualityTiers: [{ taskType: "chat", tier: "frontier", source: "test", lastEvaluated: "2026-12-24" }],
    ...overrides,
  };
}

describe("workload optimizer", () => {
  it("includes explicit cache-write charges and batch pricing", () => {
    const model = createModel();
    const result = optimizeWorkload({
      lines: [{
        id: "line-1", modelId: model.id, provider: model.provider,
        requestsPerMonth: 1, inputTokens: 1_000_000, outputTokens: 100_000,
        taskType: "chat", qualityRequirement: "must-stay-frontier",
        repeatedPrefixShare: 0.5, cacheWriteShare: 0.5, cacheDuration: "5m",
        batchEligibleShare: 0.25,
      }],
    }, [model]);

    // Batch 25%; standard 75%, of which 50% is cache-hit input, plus explicit write cost.
    expect(result.optimizedMonthlyCost).toBeGreaterThan(0);
    expect(result.savings.total).toBeCloseTo(result.currentMonthlyCost - result.optimizedMonthlyCost);
  });

  it("requires a cache duration when explicit writes are estimated", () => {
    const model = createModel();
    expect(() => optimizeWorkload({
      lines: [{
        id: "line-1", modelId: model.id, provider: model.provider,
        requestsPerMonth: 1, inputTokens: 1000, outputTokens: 100,
        taskType: "chat", qualityRequirement: "must-stay-frontier",
        repeatedPrefixShare: 0.5, batchEligibleShare: 0,
      }],
    }, [model])).toThrow(/cacheDuration/);
  });
});
