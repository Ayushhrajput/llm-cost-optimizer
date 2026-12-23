export type PricingUnit =
  | "USD_PER_MILLION_TOKENS"
  | "USD_PER_THOUSAND_REQUESTS"
  | "USD_PER_REQUEST";

export interface TokenRates {
  input: number;
  output: number;
}

export interface CacheWriteRate {
  duration: "5m" | "30m" | "1h" | "12h";
  price: number;
}

export interface PromptCachingPricing {
  cachedInput: number;
  writes: CacheWriteRate[];
}

export interface BatchPricing {
  input: number;
  output: number;
}

export interface PricingMetadata {
  source: string;
  lastVerified: string;
}

export interface ModelPricing {
  currency: "USD";
  standard: TokenRates;
  caching?: PromptCachingPricing;
  batch?: BatchPricing;
  metadata: PricingMetadata;
}