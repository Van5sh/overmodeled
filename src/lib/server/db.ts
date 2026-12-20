import { mkdir } from "node:fs/promises";
import { SCHEMA_STATEMENTS } from "./schema";

/** The one database operation the app needs: a parameterised query returning rows. */
export interface Db {
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

async function connectPostgres(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  // `prepare: false` keeps us compatible with transaction poolers such as Neon's and Supabase's.
  const sql = postgres(url, { max: 5, idle_timeout: 20, connect_timeout: 5, prepare: false });
  return {
    query: async <T>(text: string, params: unknown[] = []) =>
      (await sql.unsafe(text, params as never[])) as unknown as T[],
  };
}

/** Embedded Postgres for development and tests, so the project runs without any setup. */
export async function connectPglite(dataDir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (dataDir) await mkdir(dataDir, { recursive: true });
  const pg = new PGlite(dataDir);
  return { query: async <T>(text: string, params: unknown[] = []) => (await pg.query<T>(text, params)).rows };
}

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url && process.env.NODE_ENV === "production" && !process.env.ALLOW_EMBEDDED_DB)
    throw new Error("DATABASE_URL is not set");
  const db = url ? await connectPostgres(url) : await connectPglite(".data/pg");
  for (const statement of SCHEMA_STATEMENTS) await db.query(statement);
  return db;
}

const globalForDb = globalThis as unknown as { __overmodeledDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  globalForDb.__overmodeledDb ??= open().catch((error: unknown) => {
    globalForDb.__overmodeledDb = undefined; // Let the next request retry.
    throw error;
  });
  return globalForDb.__overmodeledDb;
}
