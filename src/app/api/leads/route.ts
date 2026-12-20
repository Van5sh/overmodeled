import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/leads";
import { getDb } from "@/lib/server/db";
import { sendReportEmail } from "@/lib/server/email";
import { fail, guarded, readBody } from "@/lib/server/http";
import { markEmailSent, saveLead } from "@/lib/server/leads";
import { LIMITS_BY_ROUTE, allow, clientIp } from "@/lib/server/rate-limit";
import { getReport } from "@/lib/server/reports";

export function POST(request: Request) {
  return guarded("leads", async () => {
    const body = await readBody(request, leadSchema);
    if (!body.ok) return body.response;
    const lead = body.data;
    // Look successful to the bot, but store and send nothing.
    if (lead.website) return NextResponse.json({ emailed: false }, { status: 201 });

    const db = await getDb();
    if (!(await allow(db, LIMITS_BY_ROUTE.lead, clientIp(request.headers))))
      return fail(429, "rate_limited", "Too many requests from your network. Try again in an hour.");
    const stored = await getReport(db, lead.reportId);
    if (!stored) return fail(404, "not_found", "That report no longer exists.");

    const leadId = await saveLead(db, lead);
    // A repeat submission never sends a second email, so the form can't be used to spam someone.
    if (!leadId) return NextResponse.json({ emailed: true }, { status: 200 });
    const emailed = await sendReportEmail(lead.email, lead.kind, lead.reportId, stored.report);
    if (emailed) await markEmailSent(db, leadId);
    return NextResponse.json({ emailed }, { status: 201 });
  });
}
