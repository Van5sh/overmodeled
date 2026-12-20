import Link from "next/link";
import { WorkloadBuilder } from "@/components/workload-builder";
import { MODELS, PROVIDERS, getModel } from "@/lib/catalog";
import { exampleReport } from "@/lib/example";
import { longDate, usd } from "@/lib/format";
import { today } from "@/lib/site";

export const revalidate = 3600;

const FAQ = [
  {
    q: "Is my data stored?",
    a: "Your workload numbers are stored so the report link works, and anyone with the link can see them. The text you type in the description box is sent to Anthropic's API to fill in the form, and we don't save it. If you give us an email, it is kept apart from the report and never shown on it.",
  },
  {
    q: "How accurate is this?",
    a: "The arithmetic is exact for the numbers you enter, using list prices we link to. The weak spots are your token counts and how much a new model writes. Each option shows how much more output it could produce before the saving disappears.",
  },
  {
    q: "How do you decide a cheaper model is good enough?",
    a: "Each task has a minimum score on a public benchmark, and a model that doesn't reach it isn't suggested. Benchmarks can't see your data, so replay real requests before you switch.",
  },
  {
    q: "Does AI work out my savings?",
    a: "No. AI only turns your description into form fields, which you check first. The costs and recommendations come from ordinary code, so the same inputs always give the same answer.",
  },
  {
    q: "What does Meterline get out of this?",
    a: "Meterline sells committed LLM capacity at a discount, and large workloads are its customers. Its 20% is always listed separately and never counted in your savings.",
  },
];

function ExampleBill() {
  const report = exampleReport(today());
  return (
    <figure className="sheet border-ink p-5 sm:p-6">
      <figcaption className="font-bold">Example: a bill, corrected</figcaption>
      <dl className="mt-4">
        {report.lines.map((line) => (
          <div key={line.line.id} className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-rule py-3">
            <dt>
              <span className="font-semibold">{line.line.name}</span>
              <span className="block text-sm">
                <s className="struck text-muted">{getModel(line.line.modelId).label}</s> {getModel(line.recommendedModelId).label}
              </span>
            </dt>
            <dd className="text-right">
              <s className="struck text-muted">{usd(line.currentCost)}</s>
              <span className="block font-bold">{usd(line.optimisedCost)}</span>
            </dd>
          </div>
        ))}
        <div className="grid grid-cols-[1fr_auto] items-end gap-x-4 border-t-2 border-ink pt-3">
          <dt className="font-semibold">Saved per year</dt>
          <dd className="display text-3xl text-save">{usd(report.annualSavings)}</dd>
        </div>
      </dl>
    </figure>
  );
}

function RetirementNotice() {
  const now = today();
  const retiring = MODELS.filter((m) => m.retiresOn && m.retiresOn > now);
  const date = retiring[0]?.retiresOn;
  if (!date) return null;
  const names = retiring.filter((m) => m.retiresOn === date).map((m) => m.label);
  return (
    <p className="mb-8 rounded bg-check-soft px-4 py-3">
      <strong>
        {names.slice(0, -1).join(", ")} and {names.at(-1)} shut down on {longDate(date)}.
      </strong>{" "}
      If you use one of them, you have to pick a new model anyway.
    </p>
  );
}

export default function Home() {
  return (
    <>
      <section className="grid items-center gap-10 pb-12 pt-8 lg:grid-cols-[1.35fr_1fr] lg:pt-14">
        <div>
          <h1 className="display text-5xl sm:text-7xl">Find out what your LLM bill should be.</h1>
          <p className="mt-6 max-w-xl text-lg">
            Describe your workload. See which cheaper models pass your quality bar, which discounts you&apos;re missing, and what you&apos;d save, with a source
            for every price.
          </p>
        </div>
        <ExampleBill />
      </section>

      <RetirementNotice />
      <WorkloadBuilder />

      <section aria-labelledby="order" className="mt-20 grid gap-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 id="order" className="text-2xl font-bold">
            Why your savings won&apos;t be double-counted
          </h2>
          <p className="mt-3">
            Most calculators add up every discount as if each were the only one. We apply them in order, and each is priced on what the last one left behind.
          </p>
        </div>
        <ol className="list-decimal space-y-3 pl-5">
          <li>
            <strong>Cheaper model.</strong> First, because every later discount depends on which model you&apos;re paying for.
          </li>
          <li>
            <strong>Routing.</strong> Easy requests go one tier down. If you need frontier quality, we show this but don&apos;t count it.
          </li>
          <li>
            <strong>Prompt caching.</strong> Priced on the new model, with a hit rate that depends on your traffic.
          </li>
          <li>
            <strong>Batch pricing.</strong> Last, because it&apos;s a discount on whatever the waiting requests still cost.
          </li>
        </ol>
      </section>

      <section aria-labelledby="faq" className="mt-20 grid gap-8 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2 id="faq" className="text-2xl font-bold">
            Questions
          </h2>
          <p className="mt-3">
            {MODELS.length} models from {PROVIDERS.length} providers.{" "}
            <Link className="link" href="/methodology">
              See every price and score
            </Link>
          </p>
        </div>
        <dl className="space-y-6">
          {FAQ.map(({ q, a }) => (
            <div key={q} className="border-t border-rule pt-4">
              <dt className="text-lg font-bold">{q}</dt>
              <dd className="mt-1 max-w-prose">{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
