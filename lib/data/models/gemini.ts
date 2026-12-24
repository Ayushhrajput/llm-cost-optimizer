import type { Model } from "@/types/model";

export const geminiModels: Model[] = [
  {
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    provider: "gemini",
    description: "Advanced reasoning model for complex engineering and agentic workloads.",

    contextWindow: 1_000_000,
    maxOutputTokens: 65_536,

    capabilities: {
      textInput: true,
      imageInput: true,
      audioInput: true,
      videoInput: true,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",

      standard: {
        input: 4,
        output: 20,
      },

      caching: {
        mode: "implicit",
        cachedInput: 0.2,
        writes: [],
      },

      batch: {
        input: 2,
        output: 10,
      },

      metadata: {
        source: "https://ai.google.dev/gemini-api/docs/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },

  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "gemini",
    description: "Frontier-level intelligence with fast task completion.",

    contextWindow: 1_000_000,
    maxOutputTokens: 65_536,

    capabilities: {
      textInput: true,
      imageInput: true,
      audioInput: true,
      videoInput: true,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",

      standard: {
        input: 3,
        output: 15,
      },

      caching: {
        mode: "implicit",
        cachedInput: 0.15,
        writes: [],
      },

      batch: {
        input: 1.5,
        output: 7.5,
      },

      metadata: {
        source: "https://ai.google.dev/gemini-api/docs/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },

  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "gemini",
    description: "Efficient model for everyday coding and agentic workloads.",

    contextWindow: 1_000_000,
    maxOutputTokens: 65_536,

    capabilities: {
      textInput: true,
      imageInput: true,
      audioInput: true,
      videoInput: true,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",

      standard: {
        input: 1.5,
        output: 7.5,
      },

      caching: {
        mode: "implicit",
        cachedInput: 0.075,
        writes: [],
      },

      batch: {
        input: 0.75,
        output: 3.75,
      },

      metadata: {
        source: "https://ai.google.dev/gemini-api/docs/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },
];
