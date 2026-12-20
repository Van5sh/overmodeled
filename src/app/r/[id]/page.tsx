import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadForm } from "@/components/lead-form";
import { ReportActions } from "@/components/report-actions";
import { ReportView } from "@/components/report-view";
import { COMMITTED_DISCOUNT, type Report } from "@/lib/engine";
import { percent, usd } from "@/lib/format";
import { loadReport } from "@/lib/server/load-report";
import { shareSummary } from "@/lib/share";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const stored = await loadReport(id);
  if (!stored) return { title: "Report not found" };
  const { title, description } = shareSummary(stored.report);
  return {
    title,
    description,
    // Shareable by link, but a company's volumes shouldn't turn up in a search engine.
    robots: { index: false },
    openGraph: { title, description, url: `/r/${id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

function Capture({ reportId, report }: { reportId: string; report: Report }) {
  const discount = percent(COMMITTED_DISCOUNT);
  if (report.verdict === "small")
    return (
      <section aria-labelledby="alert" className="sheet p-5 sm:p-8">
        <h2 id="alert" className="text-2xl font-bold">
          We&apos;ll tell you if that changes
        </h2>
        <p className="mb-5 mt-2 max-w-prose">Providers change prices every few weeks. Leave an email and we&apos;ll write only if a change would save you money.</p>
        <LeadForm reportId={reportId} kind="price_alert" />
      </section>
    );
  if (report.verdict === "large")
    return (
      <section aria-labelledby="meterline" className="rounded-md bg-ink p-5 text-white sm:p-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 id="meterline" className="display text-3xl sm:text-4xl">
              Take another {usd(report.committedCapacityMonthly)} a month off with Meterline
            </h2>
            <p className="mt-4 max-w-prose">
              Meterline sells committed LLM capacity at a flat {discount} below list price, and its gateway does the routing for you. On your optimised{" "}
              {usd(report.optimisedMonthly)} a month, that&apos;s {usd(report.committedCapacityMonthly * 12)} a year on top of the savings above.
            </p>
          </div>
          <div className="rounded bg-sheet p-5 text-ink">
            <h3 className="mb-3 text-lg font-bold">Talk it through with Meterline</h3>
            <LeadForm reportId={reportId} kind="call" />
          </div>
        </div>
        <div className="mt-8 rounded bg-sheet p-5 text-ink">
          <h3 className="mb-3 text-lg font-bold">Or just keep the report</h3>
          <LeadForm reportId={reportId} kind="save" />
        </div>
      </section>
    );
  return (
    <section aria-labelledby="save" className="sheet p-5 sm:p-8">
      <h2 id="save" className="text-2xl font-bold">
        Keep this report
      </h2>
      <p className="mb-5 mt-2 max-w-prose">
        We&apos;ll email you the link. Meterline&apos;s committed capacity could take off another {usd(report.committedCapacityMonthly)} a month, at a flat{" "}
        {discount} below list price.
      </p>
      <LeadForm reportId={reportId} kind="save" />
    </section>
  );
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const stored = await loadReport(id);
  if (!stored) notFound();
  const { report, workload } = stored;
  return (
    <ReportView
      report={report}
      actions={<ReportActions reportId={id} url={`${siteUrl()}/r/${id}`} shareText={shareSummary(report).title} workload={workload} />}
      capture={<Capture reportId={id} report={report} />}
    />
  );
}
