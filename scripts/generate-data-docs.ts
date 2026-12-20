/**
 * Writes PRICING_SOURCES.md and MODEL_TIERS.md from the catalogue the engine runs on.
 * tests/docs.test.ts fails if the committed files differ, so the docs cannot drift from the code.
 */
import { writeFileSync } from "node:fs";
import { modelTiersDoc, pricingSourcesDoc } from "./data-docs";

writeFileSync("PRICING_SOURCES.md", pricingSourcesDoc());
writeFileSync("MODEL_TIERS.md", modelTiersDoc());
console.log("Wrote PRICING_SOURCES.md and MODEL_TIERS.md");
