import type { BenchmarkCase } from "../types";
import { chatCases } from "./chat";
import { classificationExtractionCases } from "./classification-extraction";
import { summarisationCases } from "./summarisation";
import { codeGenerationCases } from "./code-generation";
import { ragQaCases } from "./rag-qa";
import { agenticCases } from "./agentic";

export const benchmarkDatasets: Record<BenchmarkCase["taskType"], BenchmarkCase[]> = {
  chat: chatCases,
  "classification-extraction": classificationExtractionCases,
  summarisation: summarisationCases,
  "code-generation": codeGenerationCases,
  "rag-qa": ragQaCases,
  agentic: agenticCases,
};
