/**
 * Public benchmark scores used to place models in quality tiers.
 *
 * Artificial Analysis scores were read from each model's page on BENCHMARKS_CHECKED_ON.
 * They are measured at the reasoning setting named in `variant`, usually the highest one.
 * A missing key means the page publishes no score; we never fill one in.
 */
export const BENCHMARKS_CHECKED_ON = "2026-12-20";

export const METRICS = {
  index: { label: "Intelligence Index v5.1", about: "AA composite of nine evaluations" },
  briefcase: { label: "AA-Briefcase v1.1", about: "Multi-step knowledge work, Elo-style score" },
  terminal: { label: "Terminal-Bench 4.1", about: "Agentic coding in a terminal, % solved" },
  automation: { label: "AutomationBench-AA v1.5", about: "Multi-step tool workflows, % solved" },
  longContext: { label: "AA-LCR v1.1", about: "Reasoning over long retrieved context, % correct" },
  multiContext: { label: "MLCR-AA", about: "Harder long-context retrieval, % correct" },
  instruction: { label: "IFBench", about: "Precise instruction following, % correct" },
  hallucination: { label: "Vectara hallucination rate", about: "Unsupported claims in summaries, %, lower is better" },
} as const;

export type MetricId = keyof typeof METRICS;
export type Scores = Partial<Record<MetricId, number>>;

export interface BenchmarkRow {
  variant: string;
  url: string;
  scores: Scores;
}

export const VECTARA_URL = "https://github.com/vectara/hallucination-leaderboard";
const aa = (slug: string) => `https://artificialanalysis.ai/models/${slug}`;

export const BENCHMARKS: Record<string, BenchmarkRow> = {
  "gpt-6.3-astra": { variant: "Max", url: aa("gpt-6-3-astra"), scores: { index: 61, briefcase: 1736, terminal: 63.6, automation: 84.5 } },
  "gpt-6.2-sol": { variant: "Max", url: aa("gpt-6-2-sol"), scores: { index: 54, briefcase: 1607, terminal: 60.1, automation: 68.9, multiContext: 37.2 } },
  "gpt-6.1-terra": { variant: "Max", url: aa("gpt-6-1-terra"), scores: { index: 47, briefcase: 1396, terminal: 56.6, automation: 64, longContext: 82.7, multiContext: 30.6 } },
  "gpt-6-luna": { variant: "Max", url: aa("gpt-6-luna"), scores: { index: 24, briefcase: 1335, terminal: 12.6, automation: 45.9, longContext: 83.3, multiContext: 26.1 } },
  "gpt-5.5": { variant: "Xhigh", url: aa("gpt-5-5"), scores: { briefcase: 1134, terminal: 16.2, longContext: 84.3, multiContext: 28.9, instruction: 75.9, hallucination: 9.3 } },
  "gpt-5.4": { variant: "Xhigh", url: aa("gpt-5-4"), scores: { longContext: 82, instruction: 73.9, hallucination: 7 } },
  "gpt-5.4-mini": { variant: "Xhigh", url: aa("gpt-5-4-mini"), scores: { briefcase: 725, terminal: 2, longContext: 77, multiContext: 20, instruction: 73.3, hallucination: 5.5 } },
  "gpt-4.1": { variant: "Default", url: aa("gpt-4-1"), scores: { longContext: 68.3, instruction: 43, hallucination: 5.6 } },
  "gpt-4.1-mini": { variant: "Default", url: aa("gpt-4-1-mini"), scores: { longContext: 44, instruction: 38.3 } },
  "gpt-4o": { variant: "Nov '24", url: aa("gpt-4o"), scores: { longContext: 49.3, instruction: 34.3, hallucination: 9.6 } },
  "gpt-4o-mini": { variant: "Default", url: aa("gpt-4o-mini"), scores: { instruction: 31 } },

  "claude-fable-5-2": { variant: "Max", url: aa("claude-fable-5-2"), scores: { index: 62, briefcase: 1776, terminal: 61.6, automation: 81.3, longContext: 83.3, multiContext: 43.9 } },
  "claude-opus-5-5": { variant: "Max", url: aa("claude-opus-5-5"), scores: { index: 55, briefcase: 1789, terminal: 59.1, automation: 64.7, longContext: 84.7, multiContext: 27.8, hallucination: 9.9 } },
  "claude-sonnet-5-5": { variant: "Max", url: aa("claude-sonnet-5-5"), scores: { index: 52, briefcase: 1804, terminal: 65.2, automation: 69.3, longContext: 82.7, multiContext: 41.7 } },
  "claude-haiku-5-5": { variant: "Max", url: aa("claude-haiku-5-5"), scores: { index: 34, briefcase: 1567, terminal: 33.3, automation: 45.9, longContext: 82.7, multiContext: 35 } },
  "claude-sonnet-4-6": { variant: "Max", url: aa("claude-sonnet-4-6"), scores: { briefcase: 1062, terminal: 2.5, longContext: 80, multiContext: 7.8, instruction: 56.6, hallucination: 10.6 } },

  "gemini-4-carbon": { variant: "High", url: aa("gemini-4-carbon"), scores: { index: 55, briefcase: 1611, terminal: 66.2, automation: 77.5, multiContext: 19.4 } },
  "gemini-4-neon": { variant: "Xhigh", url: aa("gemini-4-neon"), scores: { index: 59, briefcase: 1692, terminal: 65.2, automation: 89.3, multiContext: 31.7 } },
  "gemini-helium": { variant: "Xhigh", url: aa("gemini-helium"), scores: { index: 55, briefcase: 1753, terminal: 61.6, automation: 85.2 } },
  "gemini-3.8-flash": { variant: "High", url: aa("gemini-3-8-flash"), scores: { briefcase: 1205, terminal: 18.2, longContext: 81.3, multiContext: 10.6 } },
  "gemini-3.5-flash-lite": { variant: "Default", url: aa("gemini-3-5-flash-lite"), scores: { briefcase: 659, terminal: 1, automation: 34.1, longContext: 76, multiContext: 10.6 } },

  "mistral-large-4": { variant: "High", url: aa("mistral-large-4"), scores: { index: 24, briefcase: 1344, terminal: 24.7, automation: 58.8, multiContext: 17.8 } },
  "mistral-5-flash": { variant: "Max", url: aa("mistral-5-0-flash"), scores: { index: 37, briefcase: 1674, terminal: 44.4, automation: 79.3, multiContext: 30.6 } },
  "mistral-5-nano": { variant: "Max", url: aa("mistral-5-0-nano"), scores: { index: 33, briefcase: 1591, terminal: 32.8, automation: 75.2 } },
  "mistral-small-4": { variant: "Reasoning", url: aa("mistral-small-4"), scores: { briefcase: 250, terminal: 0, automation: 0.6, longContext: 49.7, multiContext: 1.7, instruction: 48.2, hallucination: 9.5 } },

  "deepseek-v4-pro": { variant: "0813, Max", url: aa("deepseek-v4-pro"), scores: { briefcase: 1250, terminal: 14.1, automation: 52.7, longContext: 80.3, hallucination: 8.6 } },
  "deepseek-flash": { variant: "1214, Max", url: aa("deepseek-v4-1-flash"), scores: { index: 38, briefcase: 1634, terminal: 53, automation: 75.8, multiContext: 32.2, hallucination: 4.2 } },

  "groq-qwen3.8-27b": { variant: "Xhigh", url: aa("qwen3-8-27b"), scores: { briefcase: 1391, terminal: 5.6, longContext: 82, multiContext: 22.8 } },
  "groq-gpt-oss-120b": { variant: "High", url: aa("gpt-oss-120b"), scores: { briefcase: 0, terminal: 0, automation: 0, longContext: 52, multiContext: 1.7, instruction: 69, hallucination: 14.2 } },
  "groq-gpt-oss-20b": { variant: "High", url: aa("gpt-oss-20b"), scores: { briefcase: 0, terminal: 0, longContext: 34.7, multiContext: 1.1, instruction: 65.1 } },
};
