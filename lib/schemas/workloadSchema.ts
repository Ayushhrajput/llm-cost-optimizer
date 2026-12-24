import { z } from "zod";

const percentageSchema = z.number().finite().min(0).max(1);

export const workloadLineSchema = z
  .object({
    id: z.string().min(1),

    modelId: z.string().min(1),
    provider: z.string().min(1),

    requestsPerMonth: z.number().int().positive(),

    inputTokens: z.number().int().nonnegative(),
    outputTokens: z.number().int().nonnegative(),

    taskType: z.enum([
      "chat",
      "classification-extraction",
      "summarisation",
      "code-generation",
      "rag-qa",
      "agentic",
    ]),

    qualityRequirement: z.enum([
      "must-stay-frontier",
      "good-enough",
      "cheapest-that-works",
    ]),

    repeatedPrefixShare: percentageSchema,
    batchEligibleShare: percentageSchema,

    cacheWriteShare: percentageSchema.optional(),
    cacheDuration: z.string().min(1).optional(),
  })
  .strict();

export const workloadSchema = z
  .object({
    lines: z.array(workloadLineSchema).min(1).max(100),
  })
  .strict();

export type ValidatedWorkload = z.infer<typeof workloadSchema>;
