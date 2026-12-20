import type { ModelInfo, TaskType, Tier } from "./types";

const TASKS: TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

// STARTING HYPOTHESES from each provider's own positioning (see MODEL_TIERS.md).
// Flagship = 3, strong = 2, small = 1. Cheap non-Anthropic/OpenAI/Google
// "flagships" are rated 2 until a benchmark supports 3.
function tiers(
  base: Tier,
  overrides: Partial<Record<TaskType, Tier>> = {},
): Record<TaskType, Tier> {
  const t = {} as Record<TaskType, Tier>;
  for (const k of TASKS) t[k] = base;
  return { ...t, ...overrides };
}

// All prices: USD per 1M tokens, checked 2026-12-20. Sources: PRICING_SOURCES.md
export const MODELS: ModelInfo[] = [
  // ---- Anthropic (5-minute cache write = 1.25x input) ----
  {
    id: "claude-fable-5-2", provider: "Anthropic", name: "Claude Fable 5.2",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(3),
  },
  {
    id: "claude-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(2),
  },
  {
    // Prices for prompts up to 100K tokens; longer prompts cost more.
    id: "claude-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125,
    batchDiscount: 0.5, batchStacksWithCache: true,
    tiers: tiers(1, { classification: 2 }), // Anthropic positions Haiku 5.5 for classification/extraction
  },

  // ---- OpenAI (short context <=272K; 30-minute cache write = 1.25x input) ----
  {
    id: "gpt-6-3-astra", provider: "OpenAI", name: "GPT-6.3 Astra",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(3),
  },
  {
    id: "gpt-6-2-sol", provider: "OpenAI", name: "GPT-6.2 Sol",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(2),
  },
  {
    id: "gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(1),
  },

  // ---- Google Gemini (implicit caching, no write fee until 2027-01-12) ----
  {
    id: "gemini-4-carbon", provider: "Google", name: "Gemini 4 Carbon",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(3),
  },
  {
    id: "gemini-helium", provider: "Google", name: "Gemini Helium",
    inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(2),
  },
  {
    // Explicit cache storage fee ($1 per 1M tokens per hour) is not modelled.
    id: "gemini-3-5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite",
    inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(1),
  },

  // ---- Mistral ----
  {
    id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4",
    inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(2),
  },
  {
    id: "mistral-5-flash", provider: "Mistral", name: "Mistral 5 Flash",
    inputPerM: 0.21, outputPerM: 0.6, cacheReadPerM: 0.025, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(1),
  },
  {
    id: "mistral-5-nano", provider: "Mistral", name: "Mistral 5 Nano",
    inputPerM: 0.105, outputPerM: 0.3, cacheReadPerM: 0.0125, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(1),
  },

  // ---- DeepSeek (peak-hour list price; off-peak is half) ----
  {
    id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro",
    inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: null,
    batchDiscount: null, batchStacksWithCache: false, tiers: tiers(2),
  },
  {
    id: "deepseek-v4-1-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash",
    inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: null,
    batchDiscount: null, batchStacksWithCache: false, tiers: tiers(1),
  },

  // ---- Groq: open-weight models (prices raised 2026-12-01) ----
  {
    id: "groq-gpt-oss-120b", provider: "Groq (open-weight)", name: "GPT-OSS 120B on Groq",
    inputPerM: 0.33, outputPerM: 0.71, cacheReadPerM: 0.17, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: false, tiers: tiers(2),
  },
  {
    id: "groq-gpt-oss-20b", provider: "Groq (open-weight)", name: "GPT-OSS 20B on Groq",
    inputPerM: 0.17, outputPerM: 0.36, cacheReadPerM: 0.09, cacheWritePerM: null,
    batchDiscount: 0.5, batchStacksWithCache: false, tiers: tiers(1),
  },
];

export const MODEL_BY_ID: Record<string, ModelInfo> = Object.fromEntries(
  MODELS.map((m) => [m.id, m]),
);