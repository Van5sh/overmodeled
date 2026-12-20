import { getModel, priceFor, type ModelSpec, type Price } from "../catalog";
import type { WorkloadLine } from "../workload";
import { MAX_CACHE_HIT_RATE, MINUTES_PER_MONTH } from "./assumptions";
import type { Flow } from "./types";

const PER_MILLION = 1_000_000;

/**
 * Chance that a request finds the shared prefix still cached, if requests arrive at random
 * through the month. Low-traffic workloads mostly miss, which is why caching is not free money.
 */
export function cacheHitRate(requestsPerMonth: number, ttlMinutes: number): number {
  const expectedArrivals = (requestsPerMonth / MINUTES_PER_MONTH) * ttlMinutes;
  return Math.min(MAX_CACHE_HIT_RATE, 1 - Math.exp(-expectedArrivals));
}

/** Average price per 1M prefix tokens, mixing cache reads with the writes caused by misses. */
export function prefixRate(model: ModelSpec, price: Price, prefixTokens: number, requestsPerMonth: number): number {
  if (price.cacheRead === null || prefixTokens < model.cache.minPrefixTokens) return price.input;
  const hit = cacheHitRate(requestsPerMonth, model.cache.ttlMinutes);
  const blended = hit * price.cacheRead + (1 - hit) * (price.cacheWrite ?? price.input);
  // Where write fees outweigh the reads you would leave caching off.
  return Math.min(blended, price.input);
}

export function flowCost(line: WorkloadLine, flow: Flow, date: string): number {
  const model = getModel(flow.modelId);
  const price = priceFor(model, line.inputTokens, date);
  const requests = line.requestsPerMonth * flow.share;
  const prefixTokens = line.inputTokens * (line.repeatedPrefixPercent / 100);
  const cachedRate = flow.caching ? prefixRate(model, price, prefixTokens, requests) : price.input;

  const perRequest = (ratePerPrefixToken: number) =>
    (prefixTokens * ratePerPrefixToken + (line.inputTokens - prefixTokens) * price.input + line.outputTokens * price.output) /
    PER_MILLION;

  const live = perRequest(cachedRate);
  // Some providers give the batch discount or the cache discount, not both. Take the better one.
  const discount = 1 - (model.batchDiscount ?? 0);
  const batched = model.cache.stacksWithBatch
    ? perRequest(cachedRate) * discount
    : Math.min(perRequest(price.input) * discount, live);

  return requests * (flow.batchShare * batched + (1 - flow.batchShare) * live);
}

export function planCost(line: WorkloadLine, plan: Flow[], date: string): number {
  return plan.reduce((sum, flow) => sum + flowCost(line, flow, date), 0);
}
