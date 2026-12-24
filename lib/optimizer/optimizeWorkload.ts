import type { Model, QualityTier, TaskType } from "@/types/model";

import type { Workload, WorkloadLine } from "@/types/usage";

export interface OptimizationSavings {
  modelDowngrade: number;
  promptCaching: number;
  batchProcessing: number;
  total: number;
}

export interface ModelRecommendation {
  modelId: string;
  modelName: string;
  provider: string;
  qualityTier: QualityTier;
  monthlyCost: number;
  monthlySavings: number;
}

export interface WorkloadOptimization {
  workloadId: string;
  taskType: TaskType;

  originalModel: string;
  recommendedModel: string;

  currentCost: number;
  optimizedCost: number;
  monthlySavings: number;
  savingsPercentage: number;

  savings: OptimizationSavings;

  recommendations: ModelRecommendation[];
}

export interface OptimizationResult {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;

  savings: OptimizationSavings;

  workloads: WorkloadOptimization[];
}

const QUALITY_ORDER: Record<QualityTier, number> = {
  small: 1,
  "mid-tier": 2,
  frontier: 3,
};

const QUALITY_REQUIREMENTS: Record<WorkloadLine["qualityRequirement"], number> =
  {
    "must-stay-frontier": 3,
    "good-enough": 2,
    "cheapest-that-works": 1,
  };

const PRICE_DIVISOR = 1_000_000;

function getMonthlyTokens(
  tokensPerRequest: number,
  requestsPerMonth: number,
): number {
  return tokensPerRequest * requestsPerMonth;
}

function getTokenCost(tokens: number, pricePerMillion: number): number {
  return (tokens / PRICE_DIVISOR) * pricePerMillion;
}

function getModelQuality(model: Model, taskType: TaskType): QualityTier | null {
  const quality = model.qualityTiers.find((item) => item.taskType === taskType);

  return quality?.tier ?? null;
}

function meetsQualityRequirement(
  model: Model,
  taskType: TaskType,
  requirement: WorkloadLine["qualityRequirement"],
): boolean {
  const tier = getModelQuality(model, taskType);

  if (!tier) return false;

  return QUALITY_ORDER[tier] >= QUALITY_REQUIREMENTS[requirement];
}

function clampShare(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function validatePricingUnit(model: Model): void {
  if (model.pricing.unit !== "USD_PER_MILLION_TOKENS") {
    throw new Error(`Unsupported pricing unit for ${model.id}.`);
  }
}
function calculateStandardCost(line: WorkloadLine, model: Model): number {
  validatePricingUnit(model);
  const inputTokens = getMonthlyTokens(line.inputTokens, line.requestsPerMonth);

  const outputTokens = getMonthlyTokens(
    line.outputTokens,
    line.requestsPerMonth,
  );

  const inputCost = getTokenCost(inputTokens, model.pricing.standard.input);

  const outputCost = getTokenCost(outputTokens, model.pricing.standard.output);

  return inputCost + outputCost;
}

function calculateBatchCost(line: WorkloadLine, model: Model): number {
  validatePricingUnit(model);
  const batch = model.pricing.batch;

  if (!batch) {
    return calculateStandardCost(line, model);
  }

  const batchShare = clampShare(line.batchEligibleShare);

  const standardShare = 1 - batchShare;

  const inputTokens = getMonthlyTokens(line.inputTokens, line.requestsPerMonth);

  const outputTokens = getMonthlyTokens(
    line.outputTokens,
    line.requestsPerMonth,
  );

  const standardCost =
    getTokenCost(inputTokens * standardShare, model.pricing.standard.input) +
    getTokenCost(outputTokens * standardShare, model.pricing.standard.output);

  const batchCost =
    getTokenCost(inputTokens * batchShare, batch.input) +
    getTokenCost(outputTokens * batchShare, batch.output);

  return standardCost + batchCost;
}

function calculateCachingCost(line: WorkloadLine, model: Model): number {
  validatePricingUnit(model);

  const caching = model.pricing.caching;
  const batch = model.pricing.batch;
  const batchShare = clampShare(line.batchEligibleShare);
  const standardShare = 1 - batchShare;
  const cachedShare = caching ? clampShare(line.repeatedPrefixShare) : 0;
  const uncachedShare = 1 - cachedShare;

  const inputTokens = getMonthlyTokens(line.inputTokens, line.requestsPerMonth);
  const outputTokens = getMonthlyTokens(line.outputTokens, line.requestsPerMonth);

  // Batch and prompt caching are modeled as mutually exclusive request cohorts.
  const batchInputRate = batch?.input ?? model.pricing.standard.input;
  const batchOutputRate = batch?.output ?? model.pricing.standard.output;
  const batchCost =
    getTokenCost(inputTokens * batchShare, batchInputRate) +
    getTokenCost(outputTokens * batchShare, batchOutputRate);

  const regularUncachedInputCost = getTokenCost(
    inputTokens * standardShare * uncachedShare,
    model.pricing.standard.input,
  );
  const regularCachedInputCost = caching
    ? getTokenCost(inputTokens * standardShare * cachedShare, caching.cachedInput)
    : 0;
  const regularOutputCost = getTokenCost(
    outputTokens * standardShare,
    model.pricing.standard.output,
  );

  let cacheWriteCost = 0;
  if (caching?.mode === "explicit") {
    const writeShare = clampShare(line.cacheWriteShare ?? line.repeatedPrefixShare);
    if (writeShare > 0) {
      const duration = line.cacheDuration;
      if (!duration) {
        throw new Error(
          `cacheDuration is required for explicit caching on ${model.id} when cache writes are estimated.`,
        );
      }
      const writeRate = caching.writes?.find((write) => write.duration === duration);
      if (!writeRate) {
        throw new Error(
          `No ${duration} cache-write price is configured for ${model.id}.`,
        );
      }
      cacheWriteCost = getTokenCost(
        inputTokens * standardShare * writeShare,
        writeRate.price,
      );
    }
  }

  return batchCost + regularUncachedInputCost + regularCachedInputCost +
    regularOutputCost + cacheWriteCost;
}

function calculateRecommendations(
  line: WorkloadLine,
  models: Model[],
): ModelRecommendation[] {
  return models
    .filter((model) =>
      meetsQualityRequirement(model, line.taskType, line.qualityRequirement),
    )
    .map((model) => {
      const qualityTier = getModelQuality(model, line.taskType)!;

      const monthlyCost = calculateCachingCost(line, model);

      return {
        modelId: model.id,
        modelName: model.name,
        provider: model.provider,
        qualityTier,
        monthlyCost,
        monthlySavings: 0,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);
}

function optimizeWorkloadLine(
  line: WorkloadLine,
  models: Model[],
): WorkloadOptimization {
  const originalModel = models.find((model) => model.id === line.modelId);

  if (!originalModel) {
    throw new Error(`Model ${line.modelId} not found in model catalog.`);
  }

  const currentCost = calculateStandardCost(line, originalModel);

  const recommendations = calculateRecommendations(line, models);

  const selected = recommendations[0];

  if (!selected) {
    throw new Error(
      `No benchmark-qualified model found for task "${line.taskType}" and quality requirement "${line.qualityRequirement}". Evaluate more models or adjust the requirement.`,
    );
  }

  const selectedModel = models.find((model) => model.id === selected.modelId)!;

  const optimizedCost = selected.monthlyCost;

  const modelOnlyCost = calculateStandardCost(line, selectedModel);

  const batchCost = calculateBatchCost(line, selectedModel);

  const cachingCost = calculateCachingCost(line, selectedModel);

  const modelSavings = currentCost - modelOnlyCost;

  const batchSavings = modelOnlyCost - batchCost;

  const cachingSavings = batchCost - cachingCost;

  const totalSavings = modelSavings + batchSavings + cachingSavings;

  const monthlySavings = currentCost - optimizedCost;

  const savingsPercentage =
    currentCost > 0 ? (monthlySavings / currentCost) * 100 : 0;

  return {
    workloadId: line.id,
    taskType: line.taskType,

    originalModel: originalModel.name,
    recommendedModel: selectedModel.name,

    currentCost,
    optimizedCost,
    monthlySavings,
    savingsPercentage,

    savings: {
      modelDowngrade: modelSavings,
      batchProcessing: batchSavings,
      promptCaching: cachingSavings,
      total: totalSavings,
    },

    recommendations: recommendations.slice(0, 3).map((recommendation) => ({
      ...recommendation,
      monthlySavings: currentCost - recommendation.monthlyCost,
    })),
  };
}

export function optimizeWorkload(
  workload: Workload,
  models: Model[],
): OptimizationResult {
  if (!workload.lines.length) {
    throw new Error("Workload cannot be empty.");
  }

  const workloads = workload.lines.map((line) =>
    optimizeWorkloadLine(line, models),
  );

  const currentMonthlyCost = workloads.reduce(
    (total, item) => total + item.currentCost,
    0,
  );

  const optimizedMonthlyCost = workloads.reduce(
    (total, item) => total + item.optimizedCost,
    0,
  );

  const monthlySavings = currentMonthlyCost - optimizedMonthlyCost;

  const savings: OptimizationSavings = {
    modelDowngrade: workloads.reduce(
      (total, item) => total + item.savings.modelDowngrade,
      0,
    ),

    batchProcessing: workloads.reduce(
      (total, item) => total + item.savings.batchProcessing,
      0,
    ),

    promptCaching: workloads.reduce(
      (total, item) => total + item.savings.promptCaching,
      0,
    ),

    total: monthlySavings,
  };

  return {
    currentMonthlyCost,
    optimizedMonthlyCost,

    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercentage:
      currentMonthlyCost > 0 ? (monthlySavings / currentMonthlyCost) * 100 : 0,

    savings,
    workloads,
  };
}
