import type { Model } from "@/types/model";

export const anthropicModels: Model[] = [
  {
    id: "claude-opus-5-6",
    name: "Claude Opus 5.6",
    provider: "anthropic",
    description:
      "Advanced reasoning model for complex coding and agentic workloads.",

    contextWindow: 1_000_000,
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
        input: 4,
        output: 20,
      },

      caching: {
        mode: "explicit",
        cachedInput: 0.2,
        writes: [
          { duration: "5m", price: 5 },
          { duration: "1h", price: 8 },
        ],
      },

      batch: {
        input: 2,
        output: 10,
      },

      metadata: {
        source: "https://platform.claude.com/docs/en/about-claude/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },

  {
    id: "claude-sonnet-5-6",
    name: "Claude Sonnet 5.6",
    provider: "anthropic",
    description:
      "Balanced intelligence and speed for coding and everyday agentic tasks.",

    contextWindow: 1_000_000,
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
          { duration: "5m", price: 2.5 },
          { duration: "1h", price: 4 },
        ],
      },

      batch: {
        input: 1,
        output: 5,
      },

      metadata: {
        source: "https://platform.claude.com/docs/en/about-claude/pricing",
        lastVerified: "2026-12-23",
      },
    },

    qualityTiers: [],
  },
];
