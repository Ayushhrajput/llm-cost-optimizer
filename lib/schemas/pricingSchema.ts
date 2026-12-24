import { z } from "zod";

const nonNegativeNumber = z.number().finite().nonnegative();

export const tokenRatesSchema = z.object({
  input: nonNegativeNumber,
  output: nonNegativeNumber,
});

export const cacheWriteSchema = z.object({
  duration: z.string().min(1),
  price: nonNegativeNumber,
});

export const cachingSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("none"),
    cachedInput: z.literal(0),
  }),

  z.object({
    mode: z.literal("implicit"),
    cachedInput: nonNegativeNumber,
  }),

  z.object({
    mode: z.literal("explicit"),
    cachedInput: nonNegativeNumber,
    writes: z.array(cacheWriteSchema).min(1),
  }),
]);

export const modelPricingSchema = z.object({
  currency: z.literal("USD"),
  unit: z.literal("USD_PER_MILLION_TOKENS"),

  standard: tokenRatesSchema,

  caching: cachingSchema,

  batch: tokenRatesSchema.optional(),

  conditions: z
    .array(
      z.object({
        name: z.string().min(1),
        description: z.string().min(1),
      }),
    )
    .optional(),

  metadata: z.object({
    source: z.string().url(),
    lastVerified: z.iso.date(),
    effectiveFrom: z.iso.date().optional(),
    effectiveUntil: z.iso.date().optional(),
  }),
});
