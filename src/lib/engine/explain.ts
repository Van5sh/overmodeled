import { PROVIDER_INFO, REQUIRED_TIER, TIER_LABELS, evidenceFor, getModel, priceFor, tierOf } from "../catalog";
import { count, longDate, percent, rate, usd } from "../format";
import type { WorkloadLine } from "../workload";
import { retiresSoon, type Optimised } from "./optimise";

const priceText = (modelId: string, line: WorkloadLine, date: string) => {
  const p = priceFor(getModel(modelId), line.inputTokens, date);
  return `${rate(p.input)} in / ${rate(p.output)} out`;
};

export function reasonFor(line: WorkloadLine, chosen: Optimised, ranked: Optimised[], date: string): string {
  const current = getModel(line.modelId);
  if (chosen.modelId === line.modelId) {
    const used = [chosen.levers.routing > 0 && "routing", chosen.levers.caching > 0 && "caching", chosen.levers.batch > 0 && "batch pricing"].filter(Boolean);
    return used.length > 0
      ? `Keep ${current.label}: no acceptable model saves enough to justify switching, but ${used.join(" and ")} cuts the bill as it is.`
      : `Keep ${current.label}: nothing that meets your quality bar is cheaper by enough to be worth the work.`;
  }
  const next = getModel(chosen.modelId);
  const tier = TIER_LABELS[tierOf(next.id, line.task)].toLowerCase();
  const proof = evidenceFor(next.id, line.task)[0];
  const evidence = proof ? ` (${proof.metric}: ${count(proof.score)})` : "";
  const cheapest = ranked[0];
  const runnerUp =
    cheapest && cheapest.modelId !== chosen.modelId && chosen.finalCost - cheapest.finalCost >= 0.01
      ? ` ${getModel(cheapest.modelId).label} is ${usd(chosen.finalCost - cheapest.finalCost)} a month cheaper, which is not worth a new vendor.`
      : "";
  return `${next.label} rates ${tier} for this task${evidence} at ${priceText(next.id, line, date)} per 1M tokens, against ${priceText(current.id, line, date)} for ${current.label}.${runnerUp}`;
}

export function stepsFor(line: WorkloadLine, chosen: Optimised): string[] {
  const steps: string[] = [];
  const model = getModel(chosen.modelId);
  if (chosen.modelId !== line.modelId) steps.push(`Move to ${model.label}`);
  if (chosen.levers.routing > 0 && chosen.routing)
    steps.push(`Send the easiest ${percent(chosen.routing.easyShare)} to ${getModel(chosen.routing.modelId).label}`);
  if (chosen.levers.caching > 0) steps.push("Cache the repeated prefix");
  if (chosen.levers.batch > 0) steps.push(`Batch the ${line.canWaitPercent}% that can wait`);
  return steps;
}

export function warningsFor(line: WorkloadLine, chosen: Optimised, ranked: Optimised[], date: string): string[] {
  const warnings: string[] = [];
  const current = getModel(line.modelId);

  if (current.retiresOn && retiresSoon(current, date)) {
    const gone = current.retiresOn <= date;
    const replacement = ranked[0];
    const advice =
      chosen.modelId === current.id && replacement
        ? ` The cheapest model that meets your bar is ${getModel(replacement.modelId).label}, at about ${usd(replacement.finalCost)} a month.`
        : "";
    warnings.push(`${current.label} ${gone ? "was shut down" : "shuts down"} on ${longDate(current.retiresOn)}, so you have to move either way.${advice}`);
  }

  const nextPrice = current.scheduled?.find((s) => s.from > date);
  if (nextPrice && nextPrice.price.input !== priceFor(current, line.inputTokens, date).input)
    warnings.push(`${current.label} goes up to ${rate(nextPrice.price.input)} in / ${rate(nextPrice.price.output)} out on ${longDate(nextPrice.from)}.`);

  if (line.inputTokens + line.outputTokens > current.contextWindow)
    warnings.push(`${current.label} accepts ${count(current.contextWindow)} tokens per request, so check your token counts.`);

  if (ranked.length === 0) warnings.push("None of the providers you allowed has a model proven at this quality level for this task.");

  const own = tierOf(current.id, line.task);
  if (own > 0 && own < REQUIRED_TIER[line.quality] && chosen.modelId === current.id)
    warnings.push(`You asked for ${TIER_LABELS[REQUIRED_TIER[line.quality]].toLowerCase()} quality, but ${current.label} rates ${TIER_LABELS[own].toLowerCase()} for this task today.`);
  return warnings;
}

export function tradeOffFor(line: WorkloadLine, modelId: string): string {
  const current = getModel(line.modelId);
  const model = getModel(modelId);
  if (model.id === current.id) return "What you run today. No migration.";

  const parts: string[] = [];
  const was = tierOf(current.id, line.task);
  const now = tierOf(model.id, line.task);
  if (was > now) parts.push(`Drops from ${TIER_LABELS[was].toLowerCase()} to ${TIER_LABELS[now].toLowerCase()} on public benchmarks, so test your hard cases.`);
  parts.push(
    model.provider === current.provider
      ? "Same provider and contract."
      : `New vendor: ${PROVIDER_INFO[model.provider].label} needs its own key, terms and data review.`,
  );
  if (model.provider === "deepseek") parts.push("First-party API, so check your data-residency rules.");
  if (model.cache.mode === "explicit" && line.repeatedPrefixPercent > 0) parts.push("Caching is opt-in, so it needs a code change.");
  if (model.longContext && line.inputTokens <= model.longContext.overTokens && line.inputTokens * 2 > model.longContext.overTokens)
    parts.push(`Costs more per token above ${count(model.longContext.overTokens)} input tokens.`);
  return parts.join(" ");
}
