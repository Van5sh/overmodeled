export const PROVIDERS = ["openai", "anthropic", "google", "mistral", "deepseek", "groq"] as const;
export type ProviderId = (typeof PROVIDERS)[number];

/** USD per 1M tokens. `null` means the provider publishes no such rate. */
export interface Price {
  input: number;
  output: number;
  cacheRead: number | null;
  /** Rate for writing a prefix to the cache. `null` means no write fee (billed as plain input). */
  cacheWrite: number | null;
}

export interface CachePolicy {
  /** `automatic` caches hit without code changes, so they are already in the user's bill. */
  mode: "automatic" | "explicit";
  ttlMinutes: number;
  minPrefixTokens: number;
  /** Whether cached-input rates also apply inside a batch job. */
  stacksWithBatch: boolean;
  sourceUrl: string;
}

export type ModelStatus =
  /** Sold as a current model; can be recommended. */
  | "current"
  /** Still served but superseded; selectable, never recommended. */
  | "legacy"
  /** The provider says not to use it in production; selectable, never recommended. */
  | "preview";

export interface ModelSpec {
  id: string;
  label: string;
  provider: ProviderId;
  position: "flagship" | "mid" | "small" | "older";
  status: ModelStatus;
  contextWindow: number;
  price: Price;
  /** Some providers charge more for the whole request above a prompt length. */
  longContext?: { overTokens: number; price: Price };
  /** Announced price changes, oldest first. */
  scheduled?: { from: string; price: Price }[];
  cache: CachePolicy;
  /** Fraction off for batch jobs, or `null` if there is no documented batch discount. */
  batchDiscount: number | null;
  retiresOn?: string;
  priceUrl: string;
  note?: string;
}
