import { NextResponse } from "next/server";
import { z } from "zod";
import { MAX_DESCRIPTION_CHARS } from "@/lib/intake/schema";
import { getDb } from "@/lib/server/db";
import { fail, guarded, readBody } from "@/lib/server/http";
import { extractWorkload, type IntakeFailure } from "@/lib/server/intake";
import { LIMITS_BY_ROUTE, allow, clientIp } from "@/lib/server/rate-limit";

export const maxDuration = 30;

const bodySchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, "Describe your workload in a sentence or two.")
    .max(MAX_DESCRIPTION_CHARS, `Keep the description under ${MAX_DESCRIPTION_CHARS.toLocaleString("en-US")} characters.`),
});

const FAILURES: Record<IntakeFailure, { status: number; message: string }> = {
  disabled: { status: 503, message: "The text reader is switched off right now. Fill in the form below instead; it gives the same report." },
  budget: { status: 503, message: "The text reader has used its budget for today and is back at 00:00 UTC. Fill in the form below instead; it gives the same report." },
  timeout: { status: 504, message: "Reading that took too long. Try again, or fill in the form below." },
  unavailable: { status: 502, message: "The text reader isn't responding. Fill in the form below instead; it gives the same report." },
  invalid: { status: 502, message: "We couldn't turn that into a workload. Try adding request volumes, or fill in the form below." },
  not_a_workload: { status: 422, message: "That doesn't describe an LLM workload. Say which model you use, for what, and how often." },
};

export function POST(request: Request) {
  return guarded("intake", async () => {
    const body = await readBody(request, bodySchema);
    if (!body.ok) return body.response;
    const db = await getDb();
    if (!(await allow(db, LIMITS_BY_ROUTE.intake, clientIp(request.headers))))
      return fail(429, "rate_limited", "You've used the text reader a lot this hour. Fill in the form below, or try again later.");

    const outcome = await extractWorkload(db, body.data.description);
    if (outcome.ok) return NextResponse.json({ lines: outcome.lines });
    const { status, message } = FAILURES[outcome.reason];
    return fail(status, outcome.reason, message);
  });
}
