import type { TaskType } from "../catalog";

/** Average month, used to turn monthly volume into a request rate. */
export const MINUTES_PER_MONTH = 30.4 * 24 * 60;

/** Even a busy cache misses sometimes: evictions, deploys, traffic landing on a cold server. */
export const MAX_CACHE_HIT_RATE = 0.95;

/** Given in the brief: Meterline sells committed capacity at a flat 20% off list. */
export const COMMITTED_DISCOUNT = 0.2;

/** Changing models costs engineering time, so a switch has to clear both bars to be recommended. */
export const MIN_SWITCH_SAVING_USD = 25;
export const MIN_SWITCH_SAVING_RATIO = 0.1;

/** Warn about a model shutdown this many days ahead. */
export const RETIREMENT_WARNING_DAYS = 120;

export const LARGE_SAVING_USD = 1_000;
export const SMALL_SAVING_USD = 50;

/**
 * Share of requests assumed easy enough for a model one tier down.
 *
 * RouteLLM kept 95% of GPT-4's quality while sending it only 14-26% of MT-Bench chats, but
 * needed it for 54% of MMLU. So 46% easy is the published figure in the harder case. We treat
 * that as a ceiling and go lower where mistakes cost more (code, agents).
 * https://www.lmsys.org/blog/2024-07-01-routellm/
 */
export const EASY_SHARE: Record<TaskType, number> = {
  classification: 0.45,
  chat: 0.4,
  summarisation: 0.4,
  rag: 0.3,
  code: 0.2,
  agentic: 0.1,
};
export const ROUTING_SOURCE_URL = "https://www.lmsys.org/blog/2024-07-01-routellm/";
