import { models } from "../models";
import type { Model } from "@/types/model";

/** Provider-specific view of the canonical model catalog. */
export const anthropicModels: Model[] = models.filter((model) => model.provider === "anthropic");
