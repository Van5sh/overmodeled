import { getModel, priceFor } from "../catalog";
import type { Db } from "./db";

/** The brief's ceiling. A misconfigured environment variable cannot raise it. */
const ABSOLUTE_DAILY_CAP_USD = 5;
const DEFAULT_DAILY_CAP_USD = 3;

/** Models the intake may use. Anything else is refused, so a typo can't select a pricier model. */
export const INTAKE_MODELS = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"] as const;
export type IntakeModel = (typeof INTAKE_MODELS)[number];
export const isIntakeModel = (id: string): id is IntakeModel => (INTAKE_MODELS as readonly string[]).includes(id);

export function dailyCapUsd(configured: string | undefined): number {
  const value = configured === undefined ? DEFAULT_DAILY_CAP_USD : Number(configured);
  return Number.isFinite(value) && value >= 0 ? Math.min(value, ABSOLUTE_DAILY_CAP_USD) : DEFAULT_DAILY_CAP_USD;
}

/** Upper bound for one call. A token is at least one byte, so bytes can only overestimate tokens. */
export function worstCaseCostUsd(modelId: IntakeModel, inputBytes: number, maxOutputTokens: number, date: string): number {
  const price = priceFor(getModel(modelId), inputBytes, date);
  return (inputBytes * price.input + maxOutputTokens * price.output) / 1_000_000;
}

/**
 * Reserves money before a call is made. The check and the increment are one statement, so two
 * simultaneous requests cannot both take the last of the budget. Returns false when it is spent.
 */
export async function reserveSpend(db: Db, day: string, amountUsd: number, capUsd: number): Promise<boolean> {
  if (amountUsd > capUsd) return false;
  const rows = await db.query(
    `INSERT INTO llm_spend (day, reserved_usd) VALUES ($1, $2)
     ON CONFLICT (day) DO UPDATE SET reserved_usd = llm_spend.reserved_usd + EXCLUDED.reserved_usd
     WHERE llm_spend.reserved_usd + EXCLUDED.reserved_usd <= $3
     RETURNING day`,
    [day, amountUsd.toFixed(8), capUsd],
  );
  return rows.length > 0;
}

/** Gives back the unused part of a reservation once the real token usage is known. */
export async function settleSpend(db: Db, day: string, reservedUsd: number, actualUsd: number): Promise<void> {
  const refund = Math.max(0, reservedUsd - actualUsd);
  await db.query(`UPDATE llm_spend SET reserved_usd = GREATEST(0, reserved_usd - $2) WHERE day = $1`, [day, refund.toFixed(8)]);
}
