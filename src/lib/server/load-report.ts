import "server-only";
import { cache } from "react";
import { getDb } from "./db";
import { getReport } from "./reports";

/** Shared by the page and its metadata, so one visit makes one query. */
export const loadReport = cache(async (id: string) => getReport(await getDb(), id));
