/** Idempotent, so it is safe to run on every cold start and from `npm run db:migrate`. */
export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS reports (
    id text PRIMARY KEY,
    workload jsonb NOT NULL,
    report jsonb NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS leads (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_id text NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    kind text NOT NULL CHECK (kind IN ('save', 'call', 'price_alert')),
    email text NOT NULL,
    company text,
    role text,
    spend_band text,
    email_sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (report_id, kind, email)
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    bucket text NOT NULL,
    window_start timestamptz NOT NULL,
    hits integer NOT NULL DEFAULT 1,
    PRIMARY KEY (bucket, window_start)
  )`,
  `CREATE TABLE IF NOT EXISTS llm_spend (
    day date PRIMARY KEY,
    reserved_usd numeric(12, 8) NOT NULL DEFAULT 0
  )`,
];
