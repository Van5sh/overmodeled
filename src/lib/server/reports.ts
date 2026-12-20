import { customAlphabet } from "nanoid";
import { analyse, type Report } from "../engine";
import type { Workload } from "../workload";
import type { Db } from "./db";

/** No look-alike characters, because these ids get read out and retyped. 10 characters is about 49 bits. */
const newId = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 10);
const ID_PATTERN = /^[2-9a-hjkmnp-z]{10}$/;

/**
 * A public report. It holds models, volumes and savings only. Contact details live in `leads`
 * and nothing that renders a report ever reads that table.
 */
export interface StoredReport {
  id: string;
  report: Report;
  workload: Workload;
}

/** The server recomputes the report, so a client cannot publish made-up savings. */
export async function createReport(db: Db, workload: Workload, date: string): Promise<StoredReport> {
  const id = newId();
  const report = analyse(workload, date);
  await db.query(`INSERT INTO reports (id, workload, report) VALUES ($1, $2::text::jsonb, $3::text::jsonb)`, [
    id,
    JSON.stringify(workload),
    JSON.stringify(report),
  ]);
  return { id, report, workload };
}

export async function getReport(db: Db, id: string): Promise<StoredReport | null> {
  if (!ID_PATTERN.test(id)) return null;
  const [row] = await db.query<StoredReport>(`SELECT id, workload, report FROM reports WHERE id = $1`, [id]);
  return row ?? null;
}
