import { createHmac } from "node:crypto";
import type { Db } from "./db";

export interface Limit {
  name: string;
  max: number;
  windowSeconds: number;
}

export const LIMITS_BY_ROUTE = {
  intake: { name: "intake", max: 8, windowSeconds: 3600 },
  report: { name: "report", max: 40, windowSeconds: 3600 },
  lead: { name: "lead", max: 5, windowSeconds: 3600 },
} as const satisfies Record<string, Limit>;

/** The platform's proxy sets these headers; the first x-forwarded-for entry is the client. */
export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** IPs are keyed-hashed before storage, so the table holds nothing that identifies a visitor. */
const hashIp = (ip: string): string =>
  createHmac("sha256", process.env.IP_HASH_SECRET || "development-only").update(ip).digest("hex").slice(0, 32);

/** Fixed-window counter. One atomic upsert, so parallel requests cannot slip past the limit. */
export async function allow(db: Db, limit: Limit, ip: string, now = new Date()): Promise<boolean> {
  const windowMs = limit.windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now.getTime() / windowMs) * windowMs).toISOString();
  const [row] = await db.query<{ hits: number }>(
    `INSERT INTO rate_limits (bucket, window_start) VALUES ($1, $2)
     ON CONFLICT (bucket, window_start) DO UPDATE SET hits = rate_limits.hits + 1
     RETURNING hits`,
    [`${limit.name}:${hashIp(ip)}`, windowStart],
  );
  if (row?.hits === 1) {
    await db.query(`DELETE FROM rate_limits WHERE window_start < $1`, [new Date(now.getTime() - 86_400_000).toISOString()]);
  }
  return (row?.hits ?? Infinity) <= limit.max;
}
