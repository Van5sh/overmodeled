import type { Quality, TaskType, Tier } from "../catalog";
import type { WorkloadLine } from "../workload";

/** Levers in the order they are applied. The order is part of the result: see ARCHITECTURE.md. */
export const LEVERS = ["model", "routing", "caching", "batch"] as const;
export type Lever = (typeof LEVERS)[number];
export type LeverSavings = Record<Lever, number>;

export const LEVER_LABELS: Record<Lever, string> = {
  model: "Cheaper model",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch pricing",
};

/** A slice of a line's traffic served one way. A plan is one or more flows whose shares sum to 1. */
export interface Flow {
  modelId: string;
  share: number;
  caching: boolean;
  /** Share of this flow's requests sent through a batch API, 0 to 1. */
  batchShare: number;
}

export interface ModelOption {
  modelId: string;
  tier: Tier;
  /** Monthly cost with this model plus every other lever that helps. */
  monthlyCost: number;
  sameProvider: boolean;
  recommended: boolean;
  /** How many times more output tokens this model could emit before it stops being cheaper. */
  outputHeadroom: number | null;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentCost: number;
  optimisedCost: number;
  savings: number;
  levers: LeverSavings;
  /** What each lever would save if it were the only change. These overlap, so they must not be added up. */
  alone: LeverSavings;
  recommendedModelId: string;
  routing: RoutingAdvice | null;
  steps: string[];
  reason: string;
  warnings: string[];
  options: ModelOption[];
}

export interface RoutingAdvice {
  modelId: string;
  easyShare: number;
  savings: number;
  /** False when the user asked for frontier quality: shown, but left out of every total. */
  counted: boolean;
}

export type Verdict = "large" | "moderate" | "small";

export interface Report {
  /** Prices in force on this date were used. */
  pricedOn: string;
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;
  levers: LeverSavings;
  optionalRoutingMonthly: number;
  /** 20% off whatever is left after every other lever. Never included in `monthlySavings`. */
  committedCapacityMonthly: number;
  /**
   * Annual savings if no line may drop from frontier to a lower tier, or null when the
   * recommendation doesn't lower any. Shown beside the headline so the trade is visible.
   */
  annualSavingsKeepingFrontier: number | null;
  verdict: Verdict;
}

export type { Quality, TaskType };
