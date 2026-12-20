import {
  BENCHMARKS, BENCHMARKS_CHECKED_ON, FRONTIER_INDEX, METRICS, MODELS, PRICES_CHECKED_ON, PROVIDERS, PROVIDER_INFO,
  TASKS, TASK_LABELS, TASK_RULES, TIER_LABELS, VECTARA_URL, tierOf, type MetricId, type ModelSpec, type Price, type Tier,
} from "../src/lib/catalog";

const usd = (n: number) => `$${Number(n.toFixed(4))}`;
const checked = `checked ${PRICES_CHECKED_ON}`;

function priceLines(model: ModelSpec, price: Price, suffix: string): string[] {
  const lines = [`- ${model.label}${suffix}: input ${usd(price.input)} / output ${usd(price.output)} per 1M tokens — ${model.priceUrl} — ${checked}`];
  lines.push(
    price.cacheRead === null
      ? `  - Prompt caching: no cached rate published — ${model.priceUrl} — ${checked}`
      : `  - Prompt caching: write ${price.cacheWrite === null ? `${usd(price.input)} (no extra fee)` : usd(price.cacheWrite)} / read ${usd(price.cacheRead)} per 1M tokens — ${model.priceUrl} — ${checked}`,
  );
  return lines;
}

export function pricingSourcesDoc(): string {
  const out = [
    "# Pricing sources",
    "",
    "Every price the engine uses, read from the provider's own page. USD per 1M tokens, standard tier, global endpoints.",
    "This file is generated from `src/lib/catalog/models.ts` by `npm run docs:data`, and a test fails if the two differ.",
    "",
  ];
  for (const provider of PROVIDERS) {
    const info = PROVIDER_INFO[provider];
    const models = MODELS.filter((m) => m.provider === provider);
    out.push(`## ${info.label}`, "");
    for (const m of models) {
      const tag = m.status === "legacy" ? " (legacy)" : m.status === "preview" ? " (preview)" : "";
      out.push(...priceLines(m, m.price, tag));
      if (m.longContext) out.push(...priceLines(m, m.longContext.price, `, prompts over ${m.longContext.overTokens.toLocaleString("en-US")} tokens`));
      for (const s of m.scheduled ?? []) out.push(...priceLines(m, s.price, `, from ${s.from}`));
      if (m.retiresOn) out.push(`  - Shuts down ${m.retiresOn} — https://developers.openai.com/api/docs/deprecations — ${checked}`);
      if (m.note) out.push(`  - ${m.note}`);
    }
    const c = models[0]!.cache;
    const minimums = [...new Set(models.map((m) => m.cache.minPrefixTokens))].sort((a, b) => a - b).map((n) => n.toLocaleString("en-US")).join(" / ");
    out.push(
      `- Caching rules: ${c.mode}, minimum prefix ${minimums} tokens depending on model, ${c.ttlMinutes}-minute lifetime assumed — ${c.sourceUrl} — ${checked}`,
      info.batchUrl
        ? `- Batch: 50% off${models.some((m) => m.batchDiscount === null) ? " (GPT-OSS models only)" : ""}, ${models.every((m) => m.cache.stacksWithBatch) ? "stacks with cached rates" : models.some((m) => m.cache.stacksWithBatch) ? "stacks with cached rates on models that list a cached batch price" : "not combined with the cache discount"} — ${info.batchUrl} — ${checked}`
        : `- Batch: no batch discount documented, so none is applied — ${info.priceUrl} — ${checked}`,
      "",
    );
  }
  out.push(
    "## Where a page left room for interpretation",
    "",
    "- **OpenAI cache lifetime.** GPT-6 models use the published 30-minute default. Older models are documented as roughly 5 to 10 minutes or longer; we use 5. The exact prefix minimum for older models varies, so we use 1,024.",
    "- **DeepSeek peak pricing.** Rates double during weekday peak hours. We always charge the peak rate, so the estimate errs high. The page gives no minimum prefix and says entries last hours to days; we assume 1,024 tokens and 60 minutes.",
    "- **Groq cache minimum.** The page gives a range of 128 to 1,024 tokens by model. We use 1,024, with a 5-minute lifetime because none is stated on the page we read.",
    "- **Groq Llama models.** Groq now lists Llama 3.1 and 3.3 as \"Contact Sales\" with no public price, so the open-weight models here are gpt-oss and Qwen.",
    "- **Mistral.** Cached rates are opt-in through `prompt_cache_key`. Lifetime and batch stacking aren't documented, so we assume 5 minutes and no stacking.",
    "- **Gemini storage fees** apply to explicit caches only. We model implicit caching, which has none.",
    "",
    "## Meterline",
    "",
    "- Committed capacity: flat 20% off list, as given in the assignment brief. It is shown separately and never included in the headline saving.",
    "",
  );
  return out.join("\n");
}

const tierCell = (tier: Tier) => `${TIER_LABELS[tier]}`;
const score = (id: string, metric: MetricId) => BENCHMARKS[id]?.scores[metric]?.toLocaleString("en-US") ?? "–";

export function modelTiersDoc(): string {
  const used = (task: (typeof TASKS)[number]): MetricId[] => {
    const rule = TASK_RULES[task];
    const ids = new Set([...rule.strong, ...rule.basic].flatMap((c) => Object.keys(c) as MetricId[]));
    if (rule.maxHallucination !== undefined) ids.add("hallucination");
    ids.add("index");
    return [...ids];
  };
  const checks = (list: Partial<Record<MetricId, number>>[]) =>
    list.map((c) => Object.entries(c).map(([m, min]) => `${METRICS[m as MetricId].label} ≥ ${min!.toLocaleString("en-US")}`).join(" and ")).join(", or ");

  const out = [
    "# Model tiers",
    "",
    "Tiers are computed, not assigned by hand. `src/lib/catalog/tiers.ts` holds one rule per task type, the rules run on the public scores in `benchmarks.ts`, and the engine uses the result. This file is generated by `npm run docs:data`.",
    "",
    "## How a model gets its tier",
    "",
    `- **Frontier:** passes the Strong rule for the task and scores at least ${FRONTIER_INDEX} on the ${METRICS.index.label}.`,
    "- **Strong:** passes the task's Strong rule.",
    "- **Basic:** passes the task's Basic rule only.",
    "- **Unproven:** no published score clears the Basic rule. We never recommend it for that task. It means there isn't enough evidence, not that the model is bad.",
    "",
    '"Must stay frontier" needs Frontier, "good enough is fine" needs Strong, "cheapest that works" needs Basic.',
    "",
    "## Summary",
    "",
    `| Model | ${TASKS.map((t) => TASK_LABELS[t]).join(" | ")} | Evidence |`,
    `|---|${TASKS.map(() => "---").join("|")}|---|`,
    ...MODELS.map((m) => {
      const row = BENCHMARKS[m.id];
      return `| ${m.label}${m.status === "current" ? "" : ` (${m.status})`} | ${TASKS.map((t) => tierCell(tierOf(m.id, t))).join(" | ")} | ${row ? `[${row.variant}](${row.url})` : "none found"} |`;
    }),
    "",
    "Legacy and preview models are rated so that your current model can be compared. They are never recommended.",
    "",
  ];

  for (const task of TASKS) {
    const rule = TASK_RULES[task];
    const metrics = used(task);
    const order = [...MODELS].sort((a, b) => tierOf(b.id, task) - tierOf(a.id, task));
    out.push(
      `## ${TASK_LABELS[task]}`,
      "",
      rule.why,
      "",
      `- Strong: ${checks(rule.strong)}`,
      `- Basic: ${checks(rule.basic)}`,
      ...(rule.maxHallucination !== undefined ? [`- Excluded: ${METRICS.hallucination.label} above ${rule.maxHallucination}%`] : []),
      "",
      `| Tier | Model | ${metrics.map((m) => METRICS[m].label).join(" | ")} | Source |`,
      `|---|---|${metrics.map(() => "---").join("|")}|---|`,
      ...order
        .filter((m) => BENCHMARKS[m.id])
        .map((m) => `| ${tierCell(tierOf(m.id, task))} | ${m.label} | ${metrics.map((x) => score(m.id, x)).join(" | ")} | [AA](${BENCHMARKS[m.id]!.url})${BENCHMARKS[m.id]!.scores.hallucination !== undefined && metrics.includes("hallucination") ? `, [Vectara](${VECTARA_URL})` : ""} |`),
      "",
    );
  }

  out.push(
    "## Where we used judgment",
    "",
    "- **The thresholds are ours.** The scores are public; the cut-offs are placed in visible gaps between groups of models. On Terminal-Bench 4.1, for example, nothing scores between 24.7 and 32.8, so the Strong line sits at 30.",
    "- **The frontier gate.** On AA-LCR, small models score within two points of flagships (GPT-6 Luna 83.3, Claude Opus 5.5 84.7). Read alone, that would let a small model pass as frontier for RAG. Requiring the composite index as well prevents it.",
    "- **Scores are measured at high reasoning effort.** Most rows are the provider's highest setting, named in the Evidence column. At a lower setting quality drops, and at the highest setting the model writes more billed output. The report shows how much extra output each option can produce before its saving disappears.",
    "- **AA-Briefcase stands in for chat and summarisation.** Human-preference rankings such as [Arena](https://arena.ai/leaderboard/text) would fit chat better, but we could not read scores there for most of the small models, so we did not use it.",
    "- **RAG falls back twice.** Some newer models have no AA-LCR score. MLCR-AA at 15 is a stricter bar than AA-LCR at 80: Gemini 3.8 Flash scores 81.3 on AA-LCR but only 10.6 on MLCR-AA. Gemini Helium, GPT-6.3 Astra and Mistral 5 Nano have neither score and rely on AA-Briefcase, the weakest RAG evidence in this file.",
    "- **Classification has no dedicated benchmark** with good coverage. Instruction following is the closest proxy.",
    "- **Hallucination data is partial.** Vectara has tested only some current models. We use it to exclude models, never to promote one.",
    "- **No scores found for Claude Haiku 4.5.** Its benchmark page was unavailable when we checked, so it is selectable as a current model but unrated.",
    "",
    `All scores checked ${BENCHMARKS_CHECKED_ON}. Hallucination rates: ${VECTARA_URL} (leaderboard dated 2026-11-30).`,
    "",
  );
  return out.join("\n");
}
