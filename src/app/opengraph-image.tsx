import { exampleReport } from "@/lib/example";
import { usd } from "@/lib/format";
import { OG_SIZE, ogImage } from "@/lib/og";
import { today } from "@/lib/site";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Find out what your LLM bill should be";

export default function Image() {
  const report = exampleReport(today());
  return ogImage({
    lead: "Example: two workloads on one model, corrected",
    figure: usd(report.annualSavings),
    tail: "saved a year",
    before: `${usd(report.currentMonthly)}/mo`,
    after: `${usd(report.optimisedMonthly)}/mo`,
  });
}
