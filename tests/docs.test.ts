import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BENCHMARKS, MODELS, PROVIDERS, isModelId } from "@/lib/catalog";
import { INTAKE_SYSTEM_PROMPT } from "@/lib/intake/prompt";
import { modelTiersDoc, pricingSourcesDoc } from "../scripts/data-docs";

/** These documents can be kept outside the repository; each check runs only when its file is here. */
describe("data docs match the code", () => {
  it.skipIf(!existsSync("PRICING_SOURCES.md"))("PRICING_SOURCES.md lists exactly the prices the engine uses", () => {
    expect(readFileSync("PRICING_SOURCES.md", "utf8")).toBe(pricingSourcesDoc());
  });
  it.skipIf(!existsSync("MODEL_TIERS.md"))("MODEL_TIERS.md lists exactly the tiers the engine uses", () => {
    expect(readFileSync("MODEL_TIERS.md", "utf8")).toBe(modelTiersDoc());
  });
  it.skipIf(!existsSync("PROMPTS.md"))("PROMPTS.md contains the prompt that is sent", () => {
    expect(readFileSync("PROMPTS.md", "utf8")).toContain(INTAKE_SYSTEM_PROMPT);
  });
});

describe("catalogue", () => {
  it("covers six providers, and every benchmark row belongs to a model", () => {
    expect(new Set(MODELS.map((m) => m.provider)).size).toBe(PROVIDERS.length);
    expect(Object.keys(BENCHMARKS).every(isModelId)).toBe(true);
  });
  it("never prices a cache read above plain input", () => {
    for (const { price } of MODELS) expect(price.cacheRead ?? 0).toBeLessThan(price.input);
  });
});
