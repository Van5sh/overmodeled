import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";
import { fail, guarded, readBody } from "@/lib/server/http";
import { LIMITS_BY_ROUTE, allow, clientIp } from "@/lib/server/rate-limit";
import { createReport } from "@/lib/server/reports";
import { today } from "@/lib/site";
import { workloadSchema } from "@/lib/workload";

export function POST(request: Request) {
  return guarded("reports", async () => {
    const body = await readBody(request, workloadSchema);
    if (!body.ok) return body.response;
    const db = await getDb();
    if (!(await allow(db, LIMITS_BY_ROUTE.report, clientIp(request.headers))))
      return fail(429, "rate_limited", "You've created a lot of reports this hour. Try again later.");
    const { id } = await createReport(db, body.data, today());
    return NextResponse.json({ id }, { status: 201 });
  });
}
