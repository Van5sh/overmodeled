import type { Metadata } from "next";
import { BENCHMARKS, MODELS, PRICES_CHECKED_ON, PROVIDERS, PROVIDER_INFO, TASKS, TASK_LABELS, TASK_RULES, TIER_LABELS, priceFor, tierOf } from "@/lib/catalog";
import { EASY_SHARE, MIN_SWITCH_SAVING_RATIO, MIN_SWITCH_SAVING_USD, ROUTING_SOURCE_URL } from "@/lib/engine";
import { longDate, percent, rate, usd } from "@/lib/format";
import { today } from "@/lib/site";

export const metadata: Metadata = {
  title: "Prices and method",
  description: "Every price, benchmark score and rule behind the recommendations.",
};
export const revalidate = 3600;

const scroller = "overflow-x-auto sheet";
const cell = "border-t border-rule px-3 py-2 text-left align-top";

export default function Methodology() {
  const date = today();
  return (
    <div className="space-y-14 pt-8">
      <header>
        <h1 className="display text-4xl sm:text-6xl">Prices and method</h1>
        <p className="mt-5 max-w-prose text-lg">
          Prices were read from each provider&apos;s own page on {longDate(PRICES_CHECKED_ON)}. Quality tiers are calculated from public benchmark scores by fixed
          rules.
        </p>
      </header>

      <section aria-labelledby="prices">
        <h2 id="prices" className="text-2xl font-bold">
          Prices per 1M tokens
        </h2>
        <div className={`${scroller} mt-4`} tabIndex={0} role="region" aria-labelledby="prices">
          <table className="w-full min-w-[42rem]">
            <thead>
              <tr>
                {["Model", "Input", "Output", "Cache write", "Cache read", "Batch"].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 text-left">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            {PROVIDERS.map((provider) => (
              <tbody key={provider}>
                <tr>
                  <th scope="rowgroup" colSpan={6} className={`${cell} bg-paper`}>
                    {PROVIDER_INFO[provider].label}:{" "}
                    <a className="link font-normal" href={PROVIDER_INFO[provider].priceUrl}>
                      official pricing page
                    </a>
                  </th>
                </tr>
                {MODELS.filter((m) => m.provider === provider).map((m) => {
                  const p = priceFor(m, 0, date);
                  return (
                    <tr key={m.id}>
                      <th scope="row" className={`${cell} font-semibold`}>
                        {m.label}
                        {m.note && <span className="block max-w-xs text-sm font-normal text-muted">{m.note}</span>}
                      </th>
                      <td className={cell}>{rate(p.input)}</td>
                      <td className={cell}>{rate(p.output)}</td>
                      <td className={cell}>{p.cacheRead === null ? "None" : p.cacheWrite === null ? "No fee" : rate(p.cacheWrite)}</td>
                      <td className={cell}>{p.cacheRead === null ? "None" : rate(p.cacheRead)}</td>
                      <td className={cell}>{m.batchDiscount === null ? "None" : `${percent(m.batchDiscount)} off`}</td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <section aria-labelledby="tiers">
        <h2 id="tiers" className="text-2xl font-bold">
          Quality tiers by task
        </h2>
        <p className="mt-2 max-w-prose">
          &ldquo;Unproven&rdquo; means no public score clears our minimum, so we never recommend the model for that task. Follow a model&apos;s name to its scores.
        </p>
        <div className={`${scroller} mt-4`} tabIndex={0} role="region" aria-labelledby="tiers">
          <table className="w-full min-w-[52rem]">
            <thead>
              <tr>
                <th scope="col" className="px-3 py-2 text-left">
                  Model
                </th>
                {TASKS.map((task) => (
                  <th key={task} scope="col" className="px-3 py-2 text-left">
                    {TASK_LABELS[task]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => {
                const url = BENCHMARKS[m.id]?.url;
                return (
                  <tr key={m.id}>
                    <th scope="row" className={`${cell} font-semibold`}>
                      {url ? (
                        <a className="link" href={url}>
                          {m.label}
                        </a>
                      ) : (
                        m.label
                      )}
                    </th>
                    {TASKS.map((task) => {
                      const tier = tierOf(m.id, task);
                      return (
                        <td key={task} className={`${cell} ${tier === 3 ? "font-bold" : tier === 0 ? "text-muted" : ""}`}>
                          {TIER_LABELS[tier]}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <dl className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
          {TASKS.map((task) => (
            <div key={task}>
              <dt className="font-bold">{TASK_LABELS[task]}</dt>
              <dd>{TASK_RULES[task].why}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="rules" className="max-w-prose">
        <h2 id="rules" className="text-2xl font-bold">
          Rules the engine follows
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            Any change of model or provider must save at least {usd(MIN_SWITCH_SAVING_USD)} a month and {percent(MIN_SWITCH_SAVING_RATIO)} of the line&apos;s cost.
            Otherwise we tell you to stay.
          </li>
          <li>Models that are being retired, superseded or only in preview are never recommended.</li>
          <li>Caching that a provider applies automatically is treated as part of your bill today, not as a saving.</li>
          <li>The cache hit rate is worked out from your traffic and the provider&apos;s cache lifetime. Quiet workloads get little from caching.</li>
          <li>Batch and cache discounts are combined only where the provider says they can be.</li>
          <li>
            Routing sends this share of requests one tier down:{" "}
            {TASKS.map((task) => `${TASK_LABELS[task].toLowerCase()} ${percent(EASY_SHARE[task])}`).join(", ")}. The ceiling comes from{" "}
            <a className="link" href={ROUTING_SOURCE_URL}>
              RouteLLM
            </a>
            , and we go lower where mistakes cost more.
          </li>
        </ul>
      </section>
    </div>
  );
}
