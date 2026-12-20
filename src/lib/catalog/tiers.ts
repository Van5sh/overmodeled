import { BENCHMARKS, METRICS, type MetricId, type Scores } from "./benchmarks";

export const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
export type TaskType = (typeof TASKS)[number];

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

/** 3 = frontier, 2 = strong, 1 = basic, 0 = not enough evidence for this task. */
export type Tier = 0 | 1 | 2 | 3;
export const TIER_LABELS: Record<Tier, string> = { 3: "Frontier", 2: "Strong", 1: "Basic", 0: "Unproven" };

export const QUALITY_LEVELS = ["frontier", "good_enough", "cheapest"] as const;
export type Quality = (typeof QUALITY_LEVELS)[number];
export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};
export const REQUIRED_TIER: Record<Quality, Tier> = { frontier: 3, good_enough: 2, cheapest: 1 };

type Check = Partial<Record<MetricId, number>>;

interface TaskRule {
  /** Any one of these checks is enough; every metric inside a check must be met. */
  strong: Check[];
  basic: Check[];
  /** Disqualifies a model outright when its published score is above the limit. */
  maxHallucination?: number;
  why: string;
}

/**
 * A model is "frontier" for a task when it is strong at that task AND scores at least
 * this much on the composite index. Requiring both stops a model that happens to ace one
 * saturated benchmark from being sold as a like-for-like swap for a flagship.
 */
export const FRONTIER_INDEX = 45;

export const TASK_RULES: Record<TaskType, TaskRule> = {
  chat: {
    strong: [{ briefcase: 1300 }],
    basic: [{ briefcase: 600 }],
    why: "AA-Briefcase is the broadest published test of helpful, multi-turn knowledge work and covers every current model here.",
  },
  classification: {
    strong: [{ briefcase: 600 }, { instruction: 60 }],
    basic: [{ instruction: 40 }],
    why: "Tagging and extraction are mostly instruction following. Models at 60+ on IFBench beat GPT-4o (34) and GPT-4.1 (43), which teams already trust with this work.",
  },
  summarisation: {
    strong: [{ briefcase: 1200 }],
    basic: [{ briefcase: 600 }],
    maxHallucination: 12,
    why: "Writing quality comes from AA-Briefcase; a model that invents more than 12% of summary claims on Vectara's leaderboard is excluded whatever its other scores.",
  },
  code: {
    strong: [{ terminal: 30 }],
    basic: [{ terminal: 10 }],
    why: "Terminal-Bench 4.1 runs the code, so it separates models that look similar on older, saturated coding tests.",
  },
  rag: {
    strong: [{ longContext: 80 }, { multiContext: 15 }, { briefcase: 1500 }],
    basic: [{ longContext: 70 }],
    why: "AA-LCR measures answering from long retrieved context. Where it is missing we use the harder MLCR-AA, then AA-Briefcase.",
  },
  agentic: {
    strong: [{ terminal: 30, automation: 60 }],
    basic: [{ terminal: 10, automation: 40 }],
    why: "Agents fail on their weakest step, so a model must clear both a tool-workflow test and a terminal test.",
  },
};

function passes(scores: Scores, checks: Check[]): boolean {
  return checks.some((check) =>
    (Object.entries(check) as [MetricId, number][]).every(([metric, min]) => (scores[metric] ?? -Infinity) >= min),
  );
}

export function tierOf(modelId: string, task: TaskType): Tier {
  const scores = BENCHMARKS[modelId]?.scores;
  if (!scores) return 0;
  const rule = TASK_RULES[task];
  if (rule.maxHallucination !== undefined && (scores.hallucination ?? 0) > rule.maxHallucination) return 0;
  if (passes(scores, rule.strong)) return (scores.index ?? 0) >= FRONTIER_INDEX ? 3 : 2;
  return passes(scores, rule.basic) ? 1 : 0;
}

/** The scores that decided a placement, for display next to a recommendation. */
export function evidenceFor(modelId: string, task: TaskType): { metric: string; score: number; url: string }[] {
  const row = BENCHMARKS[modelId];
  if (!row) return [];
  const rule = TASK_RULES[task];
  const relevant = new Set<MetricId>([...rule.strong, ...rule.basic].flatMap((c) => Object.keys(c) as MetricId[]));
  return [...relevant].flatMap((id) => {
    const score = row.scores[id];
    return score === undefined ? [] : [{ metric: METRICS[id].label, score, url: row.url }];
  });
}
