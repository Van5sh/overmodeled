import { beforeAll, describe, expect, it } from "vitest";
import { PROVIDERS } from "@/lib/catalog";
import { leadSchema } from "@/lib/leads";
import { connectPglite, type Db } from "@/lib/server/db";
import { reportEmail } from "@/lib/server/email";
import { saveLead } from "@/lib/server/leads";
import { allow } from "@/lib/server/rate-limit";
import { createReport, getReport } from "@/lib/server/reports";
import { SCHEMA_STATEMENTS } from "@/lib/server/schema";
import { dailyCapUsd, reserveSpend, settleSpend } from "@/lib/server/spend-cap";
import { newLine } from "@/lib/workload";

let db: Db;
beforeAll(async () => {
  db = await connectPglite();
  for (const statement of SCHEMA_STATEMENTS) await db.query(statement);
});

describe("daily spend cap", () => {
  it("never lets parallel reservations exceed the cap", async () => {
    const results = await Promise.all(Array.from({ length: 20 }, () => reserveSpend(db, "2026-12-01", 0.3, 1)));
    expect(results.filter(Boolean)).toHaveLength(3);
  });

  it("frees the unused part of a reservation", async () => {
    expect(await reserveSpend(db, "2026-12-02", 0.9, 1)).toBe(true);
    expect(await reserveSpend(db, "2026-12-02", 0.9, 1)).toBe(false);
    await settleSpend(db, "2026-12-02", 0.9, 0.01);
    expect(await reserveSpend(db, "2026-12-02", 0.9, 1)).toBe(true);
  });

  it("cannot be configured above $5 a day", () => {
    expect(dailyCapUsd("500")).toBe(5);
    expect(dailyCapUsd("not a number")).toBe(3);
    expect(dailyCapUsd("-1")).toBe(3);
    expect(dailyCapUsd("0")).toBe(0);
  });
});

describe("rate limiting", () => {
  it("blocks after the limit, per address, and resets in the next window", async () => {
    const limit = { name: "test", max: 2, windowSeconds: 60 };
    const now = new Date("2026-12-20T10:00:00Z");
    expect(await allow(db, limit, "1.1.1.1", now)).toBe(true);
    expect(await allow(db, limit, "1.1.1.1", now)).toBe(true);
    expect(await allow(db, limit, "1.1.1.1", now)).toBe(false);
    expect(await allow(db, limit, "2.2.2.2", now)).toBe(true);
    expect(await allow(db, limit, "1.1.1.1", new Date("2026-12-20T10:01:00Z"))).toBe(true);
  });

  it("stores no readable IP address", async () => {
    await allow(db, { name: "privacy", max: 1, windowSeconds: 60 }, "203.0.113.7");
    const rows = await db.query<{ bucket: string }>("SELECT bucket FROM rate_limits");
    expect(rows.some((r) => r.bucket.includes("203.0.113.7"))).toBe(false);
  });
});

describe("reports and leads", () => {
  const workload = { lines: [newLine("a")], allowedProviders: [...PROVIDERS] };

  it("round-trips a report and keeps contact details out of the public version", async () => {
    const { id, report } = await createReport(db, workload, "2026-12-20");
    const lead = leadSchema.parse({ reportId: id, kind: "save", email: "Dana@Example.com", company: "Acme Robotics" });
    expect(await saveLead(db, lead)).not.toBeNull();
    const stored = await getReport(db, id);
    expect(stored?.report).toEqual(report);
    expect(JSON.stringify(stored)).not.toMatch(/dana@example\.com|acme/i);
  });

  it("ignores a repeated lead, so one form can't send the same person two emails", async () => {
    const { id } = await createReport(db, workload, "2026-12-20");
    const lead = leadSchema.parse({ reportId: id, kind: "save", email: "a@example.com" });
    expect(await saveLead(db, lead)).not.toBeNull();
    expect(await saveLead(db, lead)).toBeNull();
  });

  it("returns null for ids that could not exist", async () => {
    expect(await getReport(db, "' OR 1=1 --")).toBeNull();
    expect(await getReport(db, "2222222222")).toBeNull();
  });

  it("links the email to the report", async () => {
    const { id, report } = await createReport(db, workload, "2026-12-20");
    expect(reportEmail("save", id, report).text).toContain(`/r/${id}`);
  });
});
