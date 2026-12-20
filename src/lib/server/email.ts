import "server-only";
import { Resend } from "resend";
import type { Report } from "../engine";
import { usd } from "../format";
import type { LeadKind } from "../leads";
import { SITE_NAME, siteUrl } from "../site";
import { env } from "./env";

/** Only computed figures and our own URL go into the message, never text a visitor typed. */
export function reportEmail(kind: LeadKind, reportId: string, report: Report): { subject: string; text: string } {
  const url = `${siteUrl()}/r/${reportId}`;
  const figures = `You spend about ${usd(report.currentMonthly)} a month today. With the changes in the report that becomes ${usd(report.optimisedMonthly)}, a saving of ${usd(report.annualSavings)} a year.`;
  const signOff = `Prices are the providers' published rates on ${report.pricedOn}. Test any new model on your own data before you switch.\n\n${SITE_NAME}`;
  switch (kind) {
    case "save":
      return { subject: "Your LLM cost report", text: `Your report:\n${url}\n\n${figures}\n\n${signOff}` };
    case "call":
      return {
        subject: "Your Meterline call request",
        text: `Thanks for asking for a call. Someone from Meterline will reply to this address to arrange a time.\n\nThe report you sent:\n${url}\n\n${figures}\n\n${signOff}`,
      };
    case "price_alert":
      return {
        subject: "You're on the price-drop list",
        text: `Your setup is already close to the cheapest sensible option, so there is nothing to change today. We'll email you if a price change means you could save money.\n\nYour report:\n${url}\n\n${signOff}`,
      };
  }
}

export async function sendReportEmail(to: string, kind: LeadKind, reportId: string, report: Report): Promise<boolean> {
  const apiKey = env.resendApiKey();
  const from = env.emailFrom();
  if (!apiKey || !from) return false;
  const { error } = await new Resend(apiKey).emails.send({ from, to, ...reportEmail(kind, reportId, report) });
  if (error) console.error("email: send failed", { name: error.name });
  return !error;
}
