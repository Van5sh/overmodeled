import type { CachePolicy, ModelSpec, Price, ProviderId } from "./types";

/** The day every price below was read from the provider's own page. */
export const PRICES_CHECKED_ON = "2026-12-20";

export const PROVIDER_INFO: Record<ProviderId, { label: string; priceUrl: string; batchUrl: string | null }> = {
  openai: {
    label: "OpenAI",
    priceUrl: "https://developers.openai.com/api/docs/pricing",
    batchUrl: "https://developers.openai.com/api/docs/pricing",
  },
  anthropic: {
    label: "Anthropic",
    priceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    batchUrl: "https://platform.claude.com/docs/en/about-claude/pricing#batch-processing",
  },
  google: {
    label: "Google",
    priceUrl: "https://aistudio.google.com/docs/pricing",
    batchUrl: "https://aistudio.google.com/docs/pricing",
  },
  mistral: {
    label: "Mistral",
    priceUrl: "https://docs.mistral.ai/inference/pricing",
    batchUrl: "https://docs.mistral.ai/capabilities/batch",
  },
  deepseek: {
    label: "DeepSeek",
    priceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    batchUrl: null,
  },
  groq: {
    label: "Groq (open-weight)",
    priceUrl: "https://console.groq.com/docs/models",
    batchUrl: "https://console.groq.com/docs/batch",
  },
};

const price = (input: number, output: number, cacheRead: number | null, cacheWrite: number | null = null): Price => ({
  input,
  output,
  cacheRead,
  cacheWrite,
});

const OPENAI_CACHE_URL = "https://developers.openai.com/api/docs/guides/prompt-caching";
const ANTHROPIC_CACHE_URL = "https://platform.claude.com/docs/en/build-with-claude/prompt-caching";
const GOOGLE_CACHE_URL = "https://aistudio.google.com/docs/caching";

const openaiCache = (ttlMinutes: number, stacksWithBatch: boolean): CachePolicy => ({
  mode: "automatic",
  ttlMinutes,
  minPrefixTokens: 1024,
  stacksWithBatch,
  sourceUrl: OPENAI_CACHE_URL,
});

const anthropicCache = (minPrefixTokens: number): CachePolicy => ({
  mode: "explicit",
  ttlMinutes: 5,
  minPrefixTokens,
  stacksWithBatch: true,
  sourceUrl: ANTHROPIC_CACHE_URL,
});

const googleCache: CachePolicy = {
  mode: "automatic",
  ttlMinutes: 5,
  minPrefixTokens: 4096,
  stacksWithBatch: true,
  sourceUrl: GOOGLE_CACHE_URL,
};

/** Opt-in via `prompt_cache_key`. TTL and batch stacking are undocumented, so we assume the worse case. */
const mistralCache: CachePolicy = {
  mode: "explicit",
  ttlMinutes: 5,
  minPrefixTokens: 64,
  stacksWithBatch: false,
  sourceUrl: "https://docs.mistral.ai/inference/conversations/advanced/prompt-caching",
};

/** Entries live "hours to days" and no minimum is published; one hour and 1,024 tokens are cautious stand-ins. */
const deepseekCache: CachePolicy = {
  mode: "automatic",
  ttlMinutes: 60,
  minPrefixTokens: 1024,
  stacksWithBatch: false,
  sourceUrl: "https://api-docs.deepseek.com/guides/kv_cache",
};

/** Groq publishes a 128-1,024 token minimum depending on model; we use the top of that range. */
const groqCache: CachePolicy = {
  mode: "automatic",
  ttlMinutes: 5,
  minPrefixTokens: 1024,
  stacksWithBatch: false,
  sourceUrl: "https://console.groq.com/docs/prompt-caching",
};

const OPENAI = PROVIDER_INFO.openai.priceUrl;
const ANTHROPIC = PROVIDER_INFO.anthropic.priceUrl;
const GOOGLE = PROVIDER_INFO.google.priceUrl;
const MISTRAL = PROVIDER_INFO.mistral.priceUrl;
const DEEPSEEK = PROVIDER_INFO.deepseek.priceUrl;
const OPENAI_LONG = 272_000;
const GEMINI_4_WRITE_FEE_FROM = "2027-01-12";
const DEEPSEEK_NOTE =
  "Priced at the weekday peak rate (01:00-04:00 and 06:00-10:00 UTC). Off-peak is half price, so a real bill is usually lower.";

export const MODELS: readonly ModelSpec[] = [
  // OpenAI
  {
    id: "gpt-6.3-astra", label: "GPT-6.3 Astra", provider: "openai", position: "flagship", status: "current",
    contextWindow: 1_000_000, price: price(8, 40, 0.4, 10),
    longContext: { overTokens: OPENAI_LONG, price: price(16, 60, 0.8, 20) },
    cache: openaiCache(30, true), batchDiscount: 0.5, priceUrl: OPENAI,
  },
  {
    id: "gpt-6.2-sol", label: "GPT-6.2 Sol", provider: "openai", position: "mid", status: "current",
    contextWindow: 1_000_000, price: price(2, 10, 0.1, 2.5),
    longContext: { overTokens: OPENAI_LONG, price: price(4, 15, 0.2, 5) },
    cache: openaiCache(30, true), batchDiscount: 0.5, priceUrl: OPENAI,
  },
  {
    id: "gpt-6.1-terra", label: "GPT-6.1 Terra", provider: "openai", position: "mid", status: "current",
    contextWindow: 1_000_000, price: price(1, 5, 0.05, 1.25),
    longContext: { overTokens: OPENAI_LONG, price: price(2, 7.5, 0.1, 2.5) },
    cache: openaiCache(30, true), batchDiscount: 0.5, priceUrl: OPENAI,
  },
  {
    id: "gpt-6-luna", label: "GPT-6 Luna", provider: "openai", position: "small", status: "current",
    contextWindow: 1_000_000, price: price(0.1, 0.5, 0.01, 0.125),
    longContext: { overTokens: OPENAI_LONG, price: price(0.2, 0.75, 0.02, 0.25) },
    cache: openaiCache(30, true), batchDiscount: 0.5, priceUrl: OPENAI,
  },
  {
    id: "gpt-5.5", label: "GPT-5.5", provider: "openai", position: "older", status: "legacy",
    contextWindow: 922_000, price: price(5, 30, 0.5),
    longContext: { overTokens: OPENAI_LONG, price: price(10, 45, 1) },
    cache: openaiCache(5, true), batchDiscount: 0.5, priceUrl: OPENAI,
  },
  {
    id: "gpt-5.4", label: "GPT-5.4", provider: "openai", position: "older", status: "legacy",
    contextWindow: 1_000_000, price: price(2.5, 15, 0.25),
    longContext: { overTokens: OPENAI_LONG, price: price(5, 22.5, 0.5) },
    cache: openaiCache(5, true), batchDiscount: 0.5, priceUrl: OPENAI,
  },
  {
    id: "gpt-5.4-mini", label: "GPT-5.4 mini", provider: "openai", position: "older", status: "legacy",
    contextWindow: 400_000, price: price(0.75, 4.5, 0.075),
    cache: openaiCache(5, true), batchDiscount: 0.5, priceUrl: OPENAI,
  },
  {
    id: "gpt-4.1", label: "GPT-4.1", provider: "openai", position: "older", status: "legacy",
    contextWindow: 1_000_000, price: price(2, 8, 0.5),
    cache: openaiCache(5, false), batchDiscount: 0.5, priceUrl: OPENAI, retiresOn: "2027-01-14",
  },
  {
    id: "gpt-4.1-mini", label: "GPT-4.1 mini", provider: "openai", position: "older", status: "legacy",
    contextWindow: 1_000_000, price: price(0.4, 1.6, 0.1),
    cache: openaiCache(5, false), batchDiscount: 0.5, priceUrl: OPENAI, retiresOn: "2027-01-14",
  },
  {
    id: "gpt-4o", label: "GPT-4o", provider: "openai", position: "older", status: "legacy",
    contextWindow: 128_000, price: price(2.5, 10, 1.25),
    cache: openaiCache(5, false), batchDiscount: 0.5, priceUrl: OPENAI, retiresOn: "2027-01-14",
  },
  {
    id: "gpt-4o-mini", label: "GPT-4o mini", provider: "openai", position: "older", status: "legacy",
    contextWindow: 128_000, price: price(0.15, 0.6, 0.075),
    cache: openaiCache(5, false), batchDiscount: 0.5, priceUrl: OPENAI, retiresOn: "2027-01-14",
  },

  // Anthropic
  {
    id: "claude-fable-5-2", label: "Claude Fable 5.2", provider: "anthropic", position: "flagship", status: "current",
    contextWindow: 1_000_000, price: price(8, 40, 0.2, 10),
    cache: anthropicCache(512), batchDiscount: 0.5, priceUrl: ANTHROPIC,
  },
  {
    id: "claude-opus-5-5", label: "Claude Opus 5.5", provider: "anthropic", position: "mid", status: "current",
    contextWindow: 1_000_000, price: price(4, 20, 0.2, 5),
    cache: anthropicCache(512), batchDiscount: 0.5, priceUrl: ANTHROPIC,
  },
  {
    id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", provider: "anthropic", position: "mid", status: "current",
    contextWindow: 1_000_000, price: price(2, 10, 0.1, 2.5),
    cache: anthropicCache(512), batchDiscount: 0.5, priceUrl: ANTHROPIC,
  },
  {
    id: "claude-haiku-5-5", label: "Claude Haiku 5.5", provider: "anthropic", position: "small", status: "current",
    contextWindow: 1_000_000, price: price(0.1, 0.5, 0.01, 0.125),
    longContext: { overTokens: 100_000, price: price(0.5, 2.5, 0.05, 0.625) },
    cache: anthropicCache(512), batchDiscount: 0.5, priceUrl: ANTHROPIC,
  },
  {
    id: "claude-sonnet-4-6", label: "Claude Sonnet 4.6", provider: "anthropic", position: "older", status: "legacy",
    contextWindow: 1_000_000, price: price(3, 15, 0.3, 3.75),
    cache: anthropicCache(1024), batchDiscount: 0.5, priceUrl: ANTHROPIC,
    note: "Newer Claude models count roughly 30% more tokens for the same text.",
  },
  {
    id: "claude-haiku-4-5", label: "Claude Haiku 4.5", provider: "anthropic", position: "older", status: "legacy",
    contextWindow: 200_000, price: price(1, 5, 0.1, 1.25),
    cache: anthropicCache(4096), batchDiscount: 0.5, priceUrl: ANTHROPIC,
    note: "Newer Claude models count roughly 30% more tokens for the same text.",
  },

  // Google
  {
    id: "gemini-4-carbon", label: "Gemini 4 Carbon", provider: "google", position: "flagship", status: "current",
    contextWindow: 1_000_000, price: price(4, 20, 0.2),
    scheduled: [{ from: GEMINI_4_WRITE_FEE_FROM, price: price(4, 20, 0.2, 5) }],
    cache: googleCache, batchDiscount: 0.5, priceUrl: GOOGLE,
  },
  {
    id: "gemini-4-neon", label: "Gemini 4 Neon", provider: "google", position: "mid", status: "current",
    contextWindow: 1_000_000, price: price(3, 15, 0.15),
    scheduled: [{ from: GEMINI_4_WRITE_FEE_FROM, price: price(3, 15, 0.15, 3.75) }],
    cache: googleCache, batchDiscount: 0.5, priceUrl: GOOGLE,
  },
  {
    id: "gemini-helium", label: "Gemini Helium", provider: "google", position: "mid", status: "current",
    contextWindow: 1_000_000, price: price(1.5, 7.5, 0.075),
    scheduled: [{ from: GEMINI_4_WRITE_FEE_FROM, price: price(1.5, 7.5, 0.075, 1.875) }],
    cache: googleCache, batchDiscount: 0.5, priceUrl: GOOGLE,
  },
  {
    id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", provider: "google", position: "small", status: "current",
    contextWindow: 1_000_000, price: price(0.3, 2.5, 0.03),
    cache: googleCache, batchDiscount: 0.5, priceUrl: GOOGLE,
  },
  {
    id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", provider: "google", position: "older", status: "legacy",
    contextWindow: 1_000_000, price: price(0.75, 3.75, 0.075),
    scheduled: [{ from: "2027-01-01", price: price(1.5, 7.5, 0.15) }],
    cache: googleCache, batchDiscount: 0.5, priceUrl: GOOGLE,
    note: "Google doubles this model's price on 1 January 2027.",
  },

  // Mistral
  {
    id: "mistral-large-4", label: "Mistral Large 4", provider: "mistral", position: "flagship", status: "current",
    contextWindow: 1_000_000, price: price(0.7, 2.1, 0.07),
    cache: mistralCache, batchDiscount: 0.5, priceUrl: MISTRAL,
  },
  {
    id: "mistral-5-flash", label: "Mistral 5 Flash", provider: "mistral", position: "mid", status: "current",
    contextWindow: 1_000_000, price: price(0.21, 0.6, 0.025),
    cache: mistralCache, batchDiscount: 0.5, priceUrl: MISTRAL,
  },
  {
    id: "mistral-5-nano", label: "Mistral 5 Nano", provider: "mistral", position: "small", status: "current",
    contextWindow: 1_000_000, price: price(0.105, 0.3, 0.0125),
    cache: mistralCache, batchDiscount: 0.5, priceUrl: MISTRAL,
  },
  {
    id: "mistral-small-4", label: "Mistral Small 4", provider: "mistral", position: "older", status: "legacy",
    contextWindow: 256_000, price: price(0.15, 0.6, null),
    cache: mistralCache, batchDiscount: 0.5, priceUrl: MISTRAL,
  },

  // DeepSeek sells two models, so it has no separate mid-tier.
  {
    id: "deepseek-v4-pro", label: "DeepSeek V4 Pro", provider: "deepseek", position: "flagship", status: "current",
    contextWindow: 1_000_000, price: price(1.32, 3.96, 0.044),
    cache: deepseekCache, batchDiscount: null, priceUrl: DEEPSEEK, note: DEEPSEEK_NOTE,
  },
  {
    id: "deepseek-flash", label: "DeepSeek V4.1 Flash", provider: "deepseek", position: "small", status: "current",
    contextWindow: 1_000_000, price: price(0.3, 1.2, 0.006),
    cache: deepseekCache, batchDiscount: null, priceUrl: DEEPSEEK, note: DEEPSEEK_NOTE,
  },

  // Open-weight models on Groq
  {
    id: "groq-qwen3.8-27b", label: "Qwen3.8 27B on Groq", provider: "groq", position: "flagship", status: "preview",
    contextWindow: 131_072, price: price(0.8, 4, null),
    cache: groqCache, batchDiscount: null, priceUrl: PROVIDER_INFO.groq.priceUrl,
    note: "Groq lists this as a preview model, for evaluation and not production.",
  },
  {
    id: "groq-gpt-oss-120b", label: "gpt-oss-120b on Groq", provider: "groq", position: "mid", status: "current",
    contextWindow: 131_072, price: price(0.33, 0.71, 0.17),
    cache: groqCache, batchDiscount: 0.5, priceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
  },
  {
    id: "groq-gpt-oss-20b", label: "gpt-oss-20b on Groq", provider: "groq", position: "small", status: "current",
    contextWindow: 131_072, price: price(0.17, 0.36, 0.09),
    cache: groqCache, batchDiscount: 0.5, priceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
  },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export const MODEL_IDS = MODELS.map((m) => m.id) as [string, ...string[]];

export function getModel(id: string): ModelSpec {
  const model = BY_ID.get(id);
  if (!model) throw new Error(`Unknown model: ${id}`);
  return model;
}

export function isModelId(id: string): boolean {
  return BY_ID.has(id);
}

/** The price in force on `date` (YYYY-MM-DD) for a request with `promptTokens` of input. */
export function priceFor(model: ModelSpec, promptTokens: number, date: string): Price {
  if (model.longContext && promptTokens > model.longContext.overTokens) return model.longContext.price;
  const changes = (model.scheduled ?? []).filter((s) => s.from <= date);
  return changes.at(-1)?.price ?? model.price;
}
