/**
 * Writes PRICING_SOURCES.md and MODEL_TIERS.md from the catalogue the engine runs on.
 * tests/docs.test.ts fails if files in the repository root differ from the code.
 */
import { writeFileSync } from "node:fs";
import { modelTiersDoc, pricingSourcesDoc } from "./data-docs";

writeFileSync("PRICING_SOURCES.md", pricingSourcesDoc());
writeFileSync("MODEL_TIERS.md", modelTiersDoc());
console.log("Wrote PRICING_SOURCES.md and MODEL_TIERS.md");
