import { describe, expect, it } from "vitest";
import { PROVIDERS, getModel, tierOf, type ProviderId } from "@/lib/catalog";
import { COMMITTED_DISCOUNT, EASY_SHARE, LEVERS, analyse } from "@/lib/engine";
import { cacheHitRate, planCost } from "@/lib/engine/cost";
import { currentPlan } from "@/lib/engine/optimise";
import { newLine, type WorkloadLine } from "@/lib/workload";

const DATE = "2026-12-20";
const run = (lines: WorkloadLine[], allowedProviders: ProviderId[] = [...PROVIDERS], date = DATE) =>
  analyse({ lines, allowedProviders }, date);
const only = (report: ReturnType<typeof run>) => report.lines[0]!;

/** A busy Claude Opus workload where every lever has something to do. */
const busyOpus = newLine("a", {
  modelId: "claude-opus-5-5",
  task: "chat",
  requestsPerMonth: 1_000_000,
  inputTokens: 10_000,
  outputTokens: 1_000,
  repeatedPrefixPercent: 80,
  canWaitPercent: 40,
  usesCaching: false,
});

describe("current cost", () => {
  it("multiplies volume by published per-token prices", () => {
    // 100k requests x (1,000 x $4 + 500 x $20) / 1M = $400 + $1,000
    const line = newLine("a", { modelId: "claude-opus-5-5", requestsPerMonth: 100_000, inputTokens: 1_000, outputTokens: 500, usesCaching: false });
    expect(only(run([line])).currentCost).toBeCloseTo(1_400, 6);
  });

  it("uses the long-context rate card above the provider's threshold", () => {
    const at = newLine("a", { modelId: "claude-haiku-5-5", requestsPerMonth: 1_000, inputTokens: 100_000, outputTokens: 0, repeatedPrefixPercent: 0 });
    const over = { ...at, inputTokens: 100_001 };
    expect(only(run([at])).currentCost).toBeCloseTo(10, 4);
    expect(only(run([over])).currentCost).toBeCloseTo(50.0005, 4);
  });

  it("switches to an announced price on the day it takes effect", () => {
    const line = newLine("a", { modelId: "gemini-3.8-flash", inputTokens: 1_000, repeatedPrefixPercent: 0 });
    const before = only(run([line], undefined, "2026-12-31")).currentCost;
    const after = only(run([line], undefined, "2027-01-01")).currentCost;
    expect(after).toBeCloseTo(before * 2, 6);
  });
});

describe("levers are not double-counted", () => {
  it("lever savings add up to exactly the gap between current and optimised cost", () => {
    const line = only(run([busyOpus], ["anthropic"]));
    const total = LEVERS.reduce((sum, lever) => sum + line.levers[lever], 0);
    expect(total).toBeCloseTo(line.currentCost - line.optimisedCost, 6);
    expect(line.levers.model).toBeGreaterThan(0);
    expect(line.levers.caching).toBeGreaterThan(0);
    expect(line.levers.batch).toBeGreaterThan(0);
  });

  it("prices caching on the replacement model, not on the model being replaced", () => {
    const line = only(run([busyOpus]));
    expect(line.recommendedModelId).not.toBe("claude-opus-5-5");
    // Caching alone on Opus would save far more than is left to save after the switch.
    expect(line.levers.caching).toBeLessThan(line.alone.caching / 10);
  });

  it("saves less in total than the levers would if you naively added them", () => {
    const line = only(run([busyOpus]));
    const naive = LEVERS.reduce((sum, lever) => sum + line.alone[lever], 0);
    expect(naive).toBeGreaterThan(line.savings);
    expect(line.savings).toBeLessThan(line.currentCost);
  });

  it("keeps committed capacity out of the headline and applies it to what is left", () => {
    const report = run([busyOpus]);
    expect(report.committedCapacityMonthly).toBeCloseTo(report.optimisedMonthly * COMMITTED_DISCOUNT, 6);
    expect(report.monthlySavings).toBeCloseTo(report.currentMonthly - report.optimisedMonthly, 6);
  });
});

describe("model choice", () => {
  it.each(["frontier", "good_enough", "cheapest"] as const)("never recommends a model below the %s bar", (quality) => {
    const required = { frontier: 3, good_enough: 2, cheapest: 1 }[quality];
    for (const task of ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const) {
      const line = only(run([{ ...busyOpus, task, quality }]));
      for (const option of line.options.filter((o) => o.modelId !== line.line.modelId))
        expect(tierOf(option.modelId, task)).toBeGreaterThanOrEqual(required);
    }
  });

  it("only recommends providers the user allowed", () => {
    const line = only(run([busyOpus], ["google"]));
    expect(getModel(line.recommendedModelId).provider).toBe("google");
    expect(line.options.every((o) => getModel(o.modelId).provider === "google")).toBe(true);
  });

  it("stays with the current provider when another vendor is only slightly cheaper", () => {
    const line = only(run([newLine("a", { modelId: "gpt-4o", requestsPerMonth: 40_000 })]));
    expect(line.recommendedModelId).toBe("gpt-6-luna");
    expect(line.options[0]!.modelId).not.toBe("gpt-6-luna");
  });

  it("warns when the current model is about to be shut down", () => {
    expect(only(run([newLine("a", { modelId: "gpt-4o" })])).warnings.join()).toContain("14 January 2027");
  });

  it("never recommends legacy or preview models", () => {
    for (const task of ["chat", "classification", "rag"] as const)
      for (const option of only(run([{ ...busyOpus, task, quality: "cheapest" }])).options)
        expect(getModel(option.modelId).status).toBe("current");
  });
});

describe("caching", () => {
  it("does not claim savings the provider already gives automatically", () => {
    const line = newLine("a", { modelId: "gpt-6-luna", inputTokens: 8_000, repeatedPrefixPercent: 80, requestsPerMonth: 5_000_000 });
    const result = only(run([line], ["openai"]));
    expect(result.levers.caching).toBe(0);
    expect(result.alone.caching).toBe(0);
  });

  it("saves nothing when the prefix is shorter than the provider minimum", () => {
    const line = newLine("a", { modelId: "claude-opus-5-5", inputTokens: 1_000, repeatedPrefixPercent: 50, usesCaching: false, requestsPerMonth: 1_000_000 });
    expect(only(run([line])).alone.caching).toBe(0); // 500 tokens, Opus 5.5 needs 512
  });

  it("gives low-traffic workloads a low hit rate", () => {
    expect(cacheHitRate(1_000, 5)).toBeLessThan(0.15);
    expect(cacheHitRate(10_000_000, 5)).toBe(0.95);
  });
});

describe("batch and routing", () => {
  it("halves only the share of traffic that can wait", () => {
    const line = newLine("a", { modelId: "claude-opus-5-5", repeatedPrefixPercent: 0, canWaitPercent: 40, usesCaching: false });
    const result = only(run([line]));
    expect(result.alone.batch).toBeCloseTo(result.currentCost * 0.4 * 0.5, 6);
  });

  it("does not stack batch and cache discounts where the provider doesn't", () => {
    const line = newLine("a", { modelId: "groq-gpt-oss-120b", inputTokens: 10_000, outputTokens: 0, repeatedPrefixPercent: 100, requestsPerMonth: 10_000_000 });
    const plan = currentPlan(line);
    const batched = planCost(line, plan.map((f) => ({ ...f, batchShare: 1 })), DATE);
    // 100B input tokens at half of $0.33, with no further cache discount
    expect(batched).toBeCloseTo(100_000 * 0.33 * 0.5, 4);
  });

  it("offers routing on frontier lines without counting it", () => {
    const line = only(run([{ ...busyOpus, quality: "frontier" }]));
    expect(line.routing?.counted).toBe(false);
    expect(line.routing?.easyShare).toBe(EASY_SHARE.chat);
    expect(line.levers.routing).toBe(0);
  });

  it("counts routing when it is worth running on an accepted quality level", () => {
    const line = newLine("a", { modelId: "gpt-6.3-astra", task: "code", requestsPerMonth: 100_000, inputTokens: 6_000, outputTokens: 1_200 });
    const result = only(run([line], ["openai"]));
    expect(result.routing).toMatchObject({ modelId: "gpt-6-luna", counted: true });
    expect(result.levers.routing).toBeGreaterThan(0);
  });
});

describe("honesty", () => {
  it("reports a small verdict instead of inventing savings for an efficient setup", () => {
    const report = run([newLine("a", { modelId: "gpt-6-luna", requestsPerMonth: 90_000 })]);
    expect(report.verdict).toBe("small");
    expect(report.monthlySavings).toBe(0);
    expect(only(report).steps).toEqual([]);
  });

  it("shows what is left of the saving if frontier work has to stay frontier", () => {
    const dropped = run([busyOpus]);
    expect(dropped.annualSavingsKeepingFrontier).toBeGreaterThan(0);
    expect(dropped.annualSavingsKeepingFrontier).toBeLessThan(dropped.annualSavings);
    expect(run([{ ...busyOpus, quality: "frontier" }]).annualSavingsKeepingFrontier).toBeNull();
  });

  it("never reports a negative saving", () => {
    for (const quality of ["frontier", "good_enough", "cheapest"] as const)
      for (const modelId of ["gpt-4o-mini", "mistral-5-nano", "groq-gpt-oss-20b", "deepseek-flash"])
        expect(run([newLine("a", { modelId, quality })]).monthlySavings).toBeGreaterThanOrEqual(0);
  });
});
