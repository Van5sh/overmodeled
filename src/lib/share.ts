import type { Report } from "./engine";
import { percent, usd } from "./format";

/** One wording for the page title, link preview and share buttons. */
export function shareSummary(report: Report): { title: string; description: string } {
  if (report.verdict === "small")
    return {
      title: "This LLM bill is already lean",
      description: `${usd(report.currentMonthly)} a month, with nothing much to cut at today's prices. Check yours.`,
    };
  return {
    title: `This LLM bill could be ${usd(report.annualSavings)} a year smaller`,
    description: `${usd(report.currentMonthly)} a month could be ${usd(report.optimisedMonthly)}, ${percent(report.savingsPercent)} less. Check yours.`,
  };
}
