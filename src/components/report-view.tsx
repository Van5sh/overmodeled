import Link from "next/link";
import type { ReactNode } from "react";
import { COMMITTED_DISCOUNT, MAX_CACHE_HIT_RATE, ROUTING_SOURCE_URL, type Report } from "@/lib/engine";
import { longDate, percent, usd } from "@/lib/format";
import { LeverChart } from "./lever-chart";
import { LineDetail } from "./line-detail";

function Headline({ report }: { report: Report }) {
  if (report.verdict === "small") {
    return (
      <>
        <h1 className="display max-w-3xl text-4xl sm:text-6xl">
          {report.monthlySavings < 1 ? "You're already running lean." : "You're close to the floor already."}
        </h1>
        <p className="mt-5 max-w-prose text-lg">
          You spend about <strong>{usd(report.currentMonthly)} a month</strong>.{" "}
          {report.monthlySavings < 1
            ? "We found nothing worth changing at today's prices."
            : `We found ${usd(report.monthlySavings)} a month, which probably isn't worth an engineer's afternoon.`}
        </p>
      </>
    );
  }
  return (
    <>
      <h1>
        <span className="block text-lg font-semibold">You could save</span>
        <span className="display block text-[clamp(3rem,13vw,8rem)] text-save">{usd(report.annualSavings)}</span>
        <span className="block text-lg font-semibold">a year on LLM calls</span>
      </h1>
      <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-x-8 border-t-2 border-ink pt-4">
        <div>
          <dt>Monthly, today</dt>
          <dd className="struck display mt-1 text-3xl sm:text-5xl">{usd(report.currentMonthly)}</dd>
        </div>
        <div>
          <dt>Monthly, optimised</dt>
          <dd className="display mt-1 text-3xl sm:text-5xl">{usd(report.optimisedMonthly)}</dd>
        </div>
      </dl>
      {report.annualSavingsKeepingFrontier !== null && (
        <p className="mt-6 max-w-prose">
          This moves some work from a frontier model to a strong one, as you said you&apos;d accept. Keep every frontier workload on a frontier model and you
          {report.annualSavingsKeepingFrontier >= 1 ? (
            <>
              &apos;d still save <strong>{usd(report.annualSavingsKeepingFrontier)} a year</strong>.
            </>
          ) : (
            <> wouldn&apos;t save anything.</>
          )}
        </p>
      )}
    </>
  );
}

interface Props {
  report: Report;
  /** Sharing controls, shown next to the headline. */
  actions?: ReactNode;
  /** Lead capture, placed after the numbers so nobody is asked for an email before seeing them. */
  capture?: ReactNode;
}

export function ReportView({ report, actions, capture }: Props) {
  return (
    <div className="space-y-14">
      <section className="pt-6 sm:pt-10">
        <Headline report={report} />
        {actions && <div className="mt-8">{actions}</div>}
      </section>

      {report.verdict !== "small" && (
        <section aria-labelledby="levers">
          <h2 id="levers" className="text-2xl font-bold">
            Where the saving comes from
          </h2>
          <p className="mb-4 mt-2 max-w-prose text-muted">
            Applied top to bottom. Each step is priced on what the steps above left behind, so nothing is counted twice.
          </p>
          <div className="sheet p-4 sm:p-6">
            <LeverChart report={report} />
          </div>
        </section>
      )}

      {capture}

      <section aria-labelledby="lines">
        <h2 id="lines" className="text-2xl font-bold">
          {report.lines.length === 1 ? "Your workload" : "Workload by workload"}
        </h2>
        <div className="mt-4 space-y-6">
          {report.lines.map((line) => (
            <LineDetail key={line.line.id} result={line} pricedOn={report.pricedOn} />
          ))}
        </div>
      </section>

      <section aria-labelledby="assumptions" className="max-w-prose">
        <h2 id="assumptions" className="text-2xl font-bold">
          What this assumes
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Published list prices on {longDate(report.pricedOn)}, in US dollars, with no negotiated discounts.</li>
          <li>
            The new model writes about as much as the old one. Reasoning models often write more, so check the output allowance listed with each
            option before you commit.
          </li>
          <li>
            Benchmarks predict quality, but your own data decides it. Replay a few hundred real requests through a new model before you switch.
          </li>
          <li>Requests arrive evenly through the month, and at most {percent(MAX_CACHE_HIT_RATE)} of them hit the cache.</li>
          <li>
            The share of easy requests used for routing is based on{" "}
            <a className="link" href={ROUTING_SOURCE_URL} rel="noopener">
              RouteLLM&apos;s published results
            </a>
            , rounded down.
          </li>
          <li>
            Meterline&apos;s {percent(COMMITTED_DISCOUNT)} discount is never part of the savings above.{" "}
            <Link className="link" href="/methodology">
              Read the full method
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
