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


export type PromptCachingPricing =
  | { mode: "implicit"; cachedInput: number }
  | { mode: "explicit"; cachedInput: number; writes: CacheWriteRate[] };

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

export interface NoCachingPricing {
  mode: "none";
  cachedInput: 0;
}

export interface ModelPricing {
  currency: Currency;
  unit: PricingUnit;
  standard: TokenRates;
  caching: PromptCachingPricing | NoCachingPricing;
  batch?: BatchPricing;
  conditions?: PricingCondition[];
  metadata: PricingMetadata;
}
