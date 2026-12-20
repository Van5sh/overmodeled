import { NextResponse } from "next/server";
import type { z } from "zod";

export const fail = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status });

const MAX_BODY_BYTES = 64_000;

/** Reads a size-limited JSON body and validates it. */
export async function readBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<{ ok: true; data: z.output<S> } | { ok: false; response: NextResponse }> {
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES)
    return { ok: false, response: fail(413, "too_large", "That request is too large.") };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, response: fail(400, "bad_json", "The request was not valid JSON.") };
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success)
    return { ok: false, response: fail(400, "invalid", parsed.error.issues[0]?.message ?? "Check the form and try again.") };
  return { ok: true, data: parsed.data };
}

/** Turns an unexpected error into a logged 503 instead of a stack trace. */
export async function guarded(route: string, handler: () => Promise<NextResponse>): Promise<NextResponse> {
  try {
    return await handler();
  } catch (error) {
    console.error(`${route}: failed`, error instanceof Error ? error.message : error);
    return fail(503, "unavailable", "Something went wrong on our side. Try again in a minute.");
  }
}
