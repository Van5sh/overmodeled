import { usd } from "@/lib/format";
import { OG_SIZE, ogImage } from "@/lib/og";
import { loadReport } from "@/lib/server/load-report";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "LLM cost report with the yearly saving";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const stored = await loadReport((await params).id);
  if (!stored) return ogImage({ lead: "LLM cost report", figure: "Not found", tail: "This report doesn't exist" });
  const { report } = stored;
  if (report.verdict === "small")
    return ogImage({ lead: "This LLM bill is", figure: "Lean", tail: "Nothing much to cut at today's prices", after: `${usd(report.currentMonthly)} a month` });
  return ogImage({
    lead: "This LLM bill could be",
    figure: usd(report.annualSavings),
    tail: "a year smaller",
    before: `${usd(report.currentMonthly)}/mo`,
    after: `${usd(report.optimisedMonthly)}/mo`,
  });
}
