"use client";

import { useSyncExternalStore } from "react";
import { z } from "zod";
import { PROVIDERS } from "./catalog";
import type { IntakeField } from "./intake/schema";
import { MAX_LINES, newLine, workloadLineSchema, type Workload, type WorkloadLine } from "./workload";

const DRAFT_KEY = "overmodeled:draft:v1";
const OWNED_KEY = "overmodeled:reports:v1";

type NumericKey = { [K in keyof WorkloadLine]: WorkloadLine[K] extends number ? K : never }[keyof WorkloadLine];
/** A line being edited. Number fields may be empty. */
export type DraftLine = Omit<WorkloadLine, NumericKey> & Record<NumericKey, number | null>;

export interface Draft {
  description: string;
  lines: DraftLine[];
  allowedProviders: Workload["allowedProviders"];
  /** Fields the AI estimated and the user has not touched yet, by line id. */
  inferred: Record<string, IntakeField[]>;
}

export const emptyDraft = (): Draft => ({
  description: "",
  lines: [newLine("line-1")],
  allowedProviders: [...PROVIDERS],
  inferred: {},
});

const nullableNumber = z.number().nullable();
const draftSchema = z.object({
  description: z.string(),
  lines: z
    .array(
      workloadLineSchema.extend({
        name: z.string(),
        requestsPerMonth: nullableNumber,
        inputTokens: nullableNumber,
        outputTokens: nullableNumber,
        repeatedPrefixPercent: nullableNumber,
        canWaitPercent: nullableNumber,
      }),
    )
    .min(1)
    .max(MAX_LINES),
  allowedProviders: z.array(z.enum(PROVIDERS)),
  inferred: z.record(z.string(), z.array(z.string())),
});

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null; // Corrupt data, or storage blocked by the browser.
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or a full disk. The form still works; it just won't survive a reload.
  }
}

/** Anything saved by an older version that no longer validates is dropped rather than half-loaded. */
export function loadDraft(): Draft {
  const parsed = draftSchema.safeParse(read(DRAFT_KEY));
  return parsed.success ? (parsed.data as Draft) : emptyDraft();
}
export const saveDraft = (draft: Draft): void => write(DRAFT_KEY, draft);

export function ownedReports(): string[] {
  const value = read(OWNED_KEY);
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
}
export const rememberReport = (id: string): void => write(OWNED_KEY, [id, ...ownedReports()].slice(0, 50));

const never = () => () => {};
/** False while rendering on the server and hydrating, true afterwards. */
export const useHydrated = (): boolean => useSyncExternalStore(never, () => true, () => false);
