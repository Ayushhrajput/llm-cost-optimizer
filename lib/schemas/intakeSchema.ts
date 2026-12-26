import { z } from "zod";
export const intakeOutputSchema=z.object({lines:z.array(z.object({
 id:z.string().optional(),provider:z.string().optional(),modelId:z.string().optional(),
 requestsPerMonth:z.number().int().positive(),inputTokens:z.number().int().nonnegative(),outputTokens:z.number().int().nonnegative(),
 taskType:z.enum(["chat","classification-extraction","summarisation","code-generation","rag-qa","agentic"]),
 qualityRequirement:z.enum(["must-stay-frontier","good-enough","cheapest-that-works"]),
 repeatedPrefixShare:z.number().min(0).max(1),batchEligibleShare:z.number().min(0).max(1),
 inferredFields:z.array(z.string()).default([])
})).min(1).max(20)});
