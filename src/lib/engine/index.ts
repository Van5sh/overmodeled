import { getModel, tierOf } from "../catalog";
import type { Workload, WorkloadLine } from "../workload";
import { COMMITTED_DISCOUNT, LARGE_SAVING_USD, SMALL_SAVING_USD } from "./assumptions";
import { planCost } from "./cost";
import { reasonFor, stepsFor, tradeOffFor, warningsFor } from "./explain";
import { bestRouting, choosePlan, currentPlan, rankOptions, withBatch, withCaching, withModel, type Context, type Optimised } from "./optimise";
import { LEVERS, type LeverSavings, type LineResult, type ModelOption, type Report } from "./types";

export * from "./types";
export * from "./assumptions";

const OPTIONS_SHOWN = 3;

/** The three cheapest acceptable models, making sure one is from the current provider when possible. */
function pickOptions(ranked: Optimised[], chosen: Optimised, line: WorkloadLine): Optimised[] {
  const provider = getModel(line.modelId).provider;
  const picked = ranked.slice(0, OPTIONS_SHOWN);
  const add = (option: Optimised | undefined) => {
    if (!option || picked.some((p) => p.modelId === option.modelId)) return;
    if (picked.length >= OPTIONS_SHOWN) picked.pop();
    picked.push(option);
  };
  if (!picked.some((o) => getModel(o.modelId).provider === provider))
    add(ranked.find((o) => getModel(o.modelId).provider === provider));
  // When the advice is to stay, the current model belongs in the comparison.
  if (chosen.modelId === line.modelId && !picked.some((p) => p.modelId === chosen.modelId)) {
    if (picked.length >= OPTIONS_SHOWN) picked.pop();
    picked.unshift(chosen);
  }
  // Likewise the recommendation itself, if cheaper vendors crowded it out.
  if (!picked.some((p) => p.modelId === chosen.modelId)) {
    if (picked.length >= OPTIONS_SHOWN) picked.pop();
    picked.push(chosen);
  }
  return picked.sort((a, b) => a.finalCost - b.finalCost);
}

/**
 * Cheaper models often write more, mostly as billed reasoning tokens. This is how much more
 * output the option could produce before it costs the same as the current setup.
 */
function outputHeadroom(ctx: Context, option: Optimised, currentCost: number): number | null {
  const { line, date } = ctx;
  if (option.modelId === line.modelId || line.outputTokens === 0) return null;
  const outputCost = option.finalCost - planCost({ ...line, outputTokens: 0 }, option.plan, date);
  const spare = currentCost - option.finalCost;
  return outputCost > 0 && spare > 0 ? 1 + spare / outputCost : null;
}

function leversAlone(ctx: Context, ranked: Optimised[], currentCost: number): LeverSavings {
  const { line, date } = ctx;
  const plan = currentPlan(line);
  const saved = (cost: number) => Math.max(0, currentCost - cost);
  return {
    model: Math.max(0, ...ranked.map((o) => saved(planCost(line, withModel(plan, o.modelId), date)))),
    routing: bestRouting(ctx, plan)?.advice.savings ?? 0,
    caching: saved(planCost(line, withCaching(plan), date)),
    batch: saved(planCost(line, withBatch(plan, line), date)),
  };
}

function analyseLine(ctx: Context): LineResult {
  const { line, date } = ctx;
  const currentCost = planCost(line, currentPlan(line), date);
  const ranked = rankOptions(ctx);
  const chosen = choosePlan(ctx, ranked);

  const options: ModelOption[] = pickOptions(ranked, chosen, line).map((o) => ({
    modelId: o.modelId,
    tier: tierOf(o.modelId, line.task),
    monthlyCost: o.finalCost,
    sameProvider: getModel(o.modelId).provider === getModel(line.modelId).provider,
    recommended: o.modelId === chosen.modelId,
    outputHeadroom: outputHeadroom(ctx, o, currentCost),
    tradeOff: tradeOffFor(line, o.modelId),
  }));

  return {
    line,
    currentCost,
    optimisedCost: chosen.finalCost,
    savings: currentCost - chosen.finalCost,
    levers: chosen.levers,
    alone: leversAlone(ctx, ranked, currentCost),
    recommendedModelId: chosen.modelId,
    routing: chosen.routing,
    steps: stepsFor(line, chosen),
    reason: reasonFor(line, chosen, ranked, date),
    warnings: warningsFor(line, chosen, ranked, date),
    options,
  };
}

const dropsFromFrontier = ({ line, recommendedModelId }: LineResult) =>
  tierOf(line.modelId, line.task) === 3 && tierOf(recommendedModelId, line.task) < 3;

function annualSavingsKeepingFrontier(lines: LineResult[], allowed: Context["allowed"], date: string): number | null {
  if (!lines.some(dropsFromFrontier)) return null;
  return 12 * sum(lines, (l) => (dropsFromFrontier(l) ? analyseLine({ line: { ...l.line, quality: "frontier" }, allowed, date }).savings : l.savings));
}

const sum = <T>(items: T[], pick: (item: T) => number): number => items.reduce((total, item) => total + pick(item), 0);

/** Turns a workload into a full report. Pure: same workload and date, same numbers. */
export function analyse(workload: Workload, date: string): Report {
  const allowed = new Set(workload.allowedProviders);
  const lines = workload.lines.map((line) => analyseLine({ line, allowed, date }));

  const currentMonthly = sum(lines, (l) => l.currentCost);
  const optimisedMonthly = sum(lines, (l) => l.optimisedCost);
  const monthlySavings = currentMonthly - optimisedMonthly;
  const levers = Object.fromEntries(LEVERS.map((k) => [k, sum(lines, (l) => l.levers[k])])) as LeverSavings;

  return {
    pricedOn: date,
    lines,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercent: currentMonthly > 0 ? monthlySavings / currentMonthly : 0,
    levers,
    optionalRoutingMonthly: sum(lines, (l) => (l.routing && !l.routing.counted ? l.routing.savings : 0)),
    committedCapacityMonthly: optimisedMonthly * COMMITTED_DISCOUNT,
    annualSavingsKeepingFrontier: annualSavingsKeepingFrontier(lines, allowed, date),
    verdict: monthlySavings > LARGE_SAVING_USD ? "large" : monthlySavings < SMALL_SAVING_USD ? "small" : "moderate",
  };
}
