import { MODELS, REQUIRED_TIER, getModel, tierOf, type ModelSpec, type ProviderId } from "../catalog";
import type { WorkloadLine } from "../workload";
import { EASY_SHARE, MIN_SWITCH_SAVING_RATIO, MIN_SWITCH_SAVING_USD, RETIREMENT_WARNING_DAYS } from "./assumptions";
import { planCost } from "./cost";
import type { Flow, LeverSavings, RoutingAdvice } from "./types";

/** Differences below a hundredth of a cent are floating-point noise. */
const EPSILON = 1e-4;

export interface Optimised {
  modelId: string;
  plan: Flow[];
  levers: LeverSavings;
  finalCost: number;
  routing: RoutingAdvice | null;
}

export interface Context {
  line: WorkloadLine;
  allowed: ReadonlySet<ProviderId>;
  date: string;
}

export function currentPlan(line: WorkloadLine): Flow[] {
  const automatic = getModel(line.modelId).cache.mode === "automatic";
  return [
    {
      modelId: line.modelId,
      share: 1,
      caching: automatic || line.usesCaching,
      batchShare: line.usesBatch ? line.canWaitPercent / 100 : 0,
    },
  ];
}

export const withModel = (plan: Flow[], modelId: string): Flow[] => plan.map((f) => ({ ...f, modelId }));
export const withCaching = (plan: Flow[]): Flow[] => plan.map((f) => ({ ...f, caching: true }));
export const withBatch = (plan: Flow[], line: WorkloadLine): Flow[] =>
  plan.map((f) => ({ ...f, batchShare: line.canWaitPercent / 100 }));
const withRouting = (plan: Flow[], easyModelId: string, easyShare: number): Flow[] =>
  plan.flatMap((f) => [
    { ...f, share: f.share * (1 - easyShare) },
    { ...f, share: f.share * easyShare, modelId: easyModelId },
  ]);

const fitsContext = (model: ModelSpec, line: WorkloadLine) =>
  line.inputTokens + line.outputTokens <= model.contextWindow;

export function daysUntil(date: string, from: string): number {
  return Math.round((Date.parse(date) - Date.parse(from)) / 86_400_000);
}

export const retiresSoon = (model: ModelSpec, date: string): boolean =>
  model.retiresOn !== undefined && daysUntil(model.retiresOn, date) <= RETIREMENT_WARNING_DAYS;

/** Models we are willing to recommend for this line at or above `minTier`. */
export function recommendable({ line, allowed }: Context, minTier: number): ModelSpec[] {
  return MODELS.filter(
    (m) =>
      m.status === "current" &&
      m.retiresOn === undefined &&
      allowed.has(m.provider) &&
      fitsContext(m, line) &&
      tierOf(m.id, line.task) >= minTier,
  );
}

/** Finds the model that makes routing the easy share cheapest, or null if nothing beats staying put. */
export function bestRouting(ctx: Context, plan: Flow[]): { plan: Flow[]; advice: RoutingAdvice } | null {
  const { line, date } = ctx;
  const required = REQUIRED_TIER[line.quality];
  if (required <= 1) return null; // Already on the cheapest tier: nothing easier to peel off.
  const easyShare = EASY_SHARE[line.task];
  const before = planCost(line, plan, date);
  let best: { plan: Flow[]; advice: RoutingAdvice } | null = null;
  for (const model of recommendable(ctx, required - 1)) {
    const routed = withRouting(plan, model.id, easyShare);
    const savings = before - planCost(line, routed, date);
    if (savings > Math.max(EPSILON, best?.advice.savings ?? 0)) {
      best = { plan: routed, advice: { modelId: model.id, easyShare, savings, counted: line.quality !== "frontier" } };
    }
  }
  return best;
}

/**
 * Applies the levers one after another to a single plan and records how far each one moves the
 * cost. Every lever is priced on what the previous ones left behind, so the savings add up to
 * exactly (current - final) and cannot overlap.
 *
 * Order: model, routing, caching, batch. The first two decide which model serves a request;
 * caching and batch are discounts on that model's price, so they can only be priced afterwards.
 */
export function optimiseWith(ctx: Context, modelId: string): Optimised {
  const { line, date } = ctx;
  let plan = currentPlan(line);
  let cost = planCost(line, plan, date);
  const levers: LeverSavings = { model: 0, routing: 0, caching: 0, batch: 0 };

  const tryLever = (lever: keyof LeverSavings, next: Flow[], force = false) => {
    const nextCost = planCost(line, next, date);
    if (!force && cost - nextCost <= EPSILON) return;
    levers[lever] = cost - nextCost;
    plan = next;
    cost = nextCost;
  };

  if (modelId !== line.modelId) tryLever("model", withModel(plan, modelId), true);

  let routing: RoutingAdvice | null = null;
  if (line.quality !== "frontier") {
    const routed = bestRouting(ctx, plan);
    // A router is one more service to run, so it has to clear the same bar as a migration.
    if (routed && isWorthwhile(routed.advice.savings, cost)) {
      routing = routed.advice;
      tryLever("routing", routed.plan);
    }
  }
  tryLever("caching", withCaching(plan));
  tryLever("batch", withBatch(plan, line));

  // For frontier lines routing is an option the user has to accept, priced on the finished plan.
  if (line.quality === "frontier") routing = bestRouting(ctx, plan)?.advice ?? null;

  return { modelId, plan, levers, finalCost: cost, routing };
}

/** Every acceptable model with the remaining levers applied, cheapest first. */
export function rankOptions(ctx: Context): Optimised[] {
  return recommendable(ctx, REQUIRED_TIER[ctx.line.quality])
    .map((m) => optimiseWith(ctx, m.id))
    .sort((a, b) => a.finalCost - b.finalCost);
}

/** Engineering work has to clear both a dollar bar and a share-of-bill bar. */
const isWorthwhile = (saving: number, currentCost: number) =>
  saving >= MIN_SWITCH_SAVING_USD && saving >= currentCost * MIN_SWITCH_SAVING_RATIO;

/**
 * Decides how much change to recommend. Each bigger step must pay for itself:
 * keep the model, then change model within the same provider, then change provider.
 */
export function choosePlan(ctx: Context, ranked: Optimised[]): Optimised {
  const { line, date } = ctx;
  const current = getModel(line.modelId);
  const currentCost = planCost(line, currentPlan(line), date);
  const stay = optimiseWith(ctx, line.modelId);

  // A switch has to win on price alone, not only once other levers are stacked on it.
  const cheaper = ranked.filter((o) => o.modelId !== line.modelId && o.levers.model > EPSILON);
  const sameProvider = cheaper.find((o) => getModel(o.modelId).provider === current.provider);
  const anyProvider = cheaper[0];

  // If the current model is being shut down, the migration is happening anyway.
  const mustMove = retiresSoon(current, date);
  let choice = stay;
  if (sameProvider && (mustMove || isWorthwhile(stay.finalCost - sameProvider.finalCost, currentCost))) choice = sameProvider;
  if (anyProvider && ((mustMove && choice === stay) || isWorthwhile(choice.finalCost - anyProvider.finalCost, currentCost)))
    choice = anyProvider;
  return choice;
}
