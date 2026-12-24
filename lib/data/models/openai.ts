import type { Model } from "@/types/model";

export const openaiModels: Model[] = [
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    description: "Flagship model for complex reasoning and coding.",

    contextWindow: 1_050_000,
    maxOutputTokens: 128_000,

    capabilities: {
      textInput: true,
      imageInput: true,
      audioInput: true,
      videoInput: false,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",

      standard: {
        input: 8,
        output: 40,
      },

      caching: {
        mode: "explicit",
        cachedInput: 0.4,
        writes: [
          { duration: "30m", price: 10 },
          { duration: "12h", price: 20 },
        ],
      },

      batch: {
        input: 4,
        output: 20,
      },

      metadata: {
        source: "https://developers.openai.com/api/docs/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },

  {
    id: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    description: "Balanced model for everyday tasks and agents.",

    contextWindow: 1_050_000,
    maxOutputTokens: 128_000,

    capabilities: {
      textInput: true,
      imageInput: true,
      audioInput: false,
      videoInput: false,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",

      standard: {
        input: 2,
        output: 10,
      },

      caching: {
        mode: "explicit",
        cachedInput: 0.1,
        writes: [
          { duration: "30m", price: 2.5 },
          { duration: "12h", price: 5 },
        ],
      },

      batch: {
        input: 1,
        output: 5,
      },

      metadata: {
        source: "https://developers.openai.com/api/docs/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },

  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "openai",
    description: "Efficient model for visual reasoning and writing.",

    contextWindow: 1_050_000,
    maxOutputTokens: 128_000,

    capabilities: {
      textInput: true,
      imageInput: true,
      audioInput: false,
      videoInput: false,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",

      standard: {
        input: 1,
        output: 5,
      },

      caching: {
        mode: "explicit",
        cachedInput: 0.05,
        writes: [
          { duration: "30m", price: 1.25 },
          { duration: "12h", price: 2.5 },
        ],
      },

      batch: {
        input: 0.5,
        output: 2.5,
      },

      metadata: {
        source: "https://developers.openai.com/api/docs/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },

  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    description: "Cost-efficient model for focused, high-volume tasks.",

    contextWindow: 1_050_000,
    maxOutputTokens: 128_000,

    capabilities: {
      textInput: true,
      imageInput: true,
      audioInput: false,
      videoInput: false,
      textOutput: true,
      reasoning: true,
      functionCalling: true,
      structuredOutputs: true,
    },

    pricing: {
      currency: "USD",
      unit: "USD_PER_MILLION_TOKENS",

      standard: {
        input: 0.1,
        output: 0.5,
      },

      caching: {
        mode: "explicit",
        cachedInput: 0.01,
        writes: [
          { duration: "30m", price: 0.125 },
          { duration: "12h", price: 0.25 },
        ],
      },

      batch: {
        input: 0.05,
        output: 0.25,
      },

      metadata: {
        source: "https://developers.openai.com/api/docs/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },
];
