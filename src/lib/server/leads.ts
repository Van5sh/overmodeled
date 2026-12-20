import type { Lead } from "../leads";
import type { Db } from "./db";

/** Saves a lead. Returns its id, or null if this person already sent the same request. */
export async function saveLead(db: Db, lead: Lead): Promise<string | null> {
  const [row] = await db.query<{ id: string | number }>(
    `INSERT INTO leads (report_id, kind, email, company, role, spend_band)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (report_id, kind, email) DO NOTHING
     RETURNING id`,
    [lead.reportId, lead.kind, lead.email, lead.company ?? null, lead.role ?? null, lead.spendBand ?? null],
  );
  return row ? String(row.id) : null;
}

export async function markEmailSent(db: Db, leadId: string): Promise<void> {
  await db.query(`UPDATE leads SET email_sent_at = now() WHERE id = $1`, [leadId]);
}
