export type Currency = "USD";
export type PricingUnit = "USD_PER_MILLION_TOKENS";

export type CacheMode =
  | "none"
  | "implicit"
  | "explicit";


export interface TokenRates {
  input: number;
  output: number;
}

export interface CacheWriteRate {
  duration: string;
  price: number;
}


export interface PromptCachingPricing {
  mode: Exclude<CacheMode, "none">;
  cachedInput: number;
  writes?: CacheWriteRate[];
}

export interface BatchPricing {
  input: number;
  output: number;
}

export interface PricingCondition {
  name: string;
  description: string;
}

export interface PricingMetadata {
  source: string;
  lastVerified: string;
  effectiveFrom?: string;
  effectiveUntil?: string;
}

export interface ModelPricing {
  currency: Currency;
  unit: PricingUnit;
  standard: TokenRates;
  caching: PromptCachingPricing;
  batch?: BatchPricing;
  conditions?: PricingCondition[];
  metadata: PricingMetadata;
}
