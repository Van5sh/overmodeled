import { z } from "zod";
import { MODEL_IDS, QUALITY_LEVELS, TASKS, getModel } from "../catalog";
import { LIMITS, newLine, type WorkloadLine } from "../workload";

export const MAX_DESCRIPTION_CHARS = 2_000;
const MAX_INTAKE_LINES = 6;

/** The fields a user may have stated, and that we therefore mark as stated or inferred. */
export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "repeatedPrefixPercent",
  "canWaitPercent",
] as const;
export type IntakeField = (typeof INTAKE_FIELDS)[number];

/** What the model must return. Bounds are checked here too, because the API only enforces shape. */
export const intakeOutputSchema = z.object({
  is_llm_workload: z.boolean().describe("False if the text does not describe using an LLM API"),
  lines: z
    .array(
      z.object({
        name: z.string().min(1).max(60).describe("Short name for this workload, e.g. 'Support bot'"),
        modelId: z.enum(MODEL_IDS),
        requestsPerMonth: z.number().int().min(LIMITS.requestsPerMonth.min).max(LIMITS.requestsPerMonth.max),
        inputTokens: z.number().int().min(LIMITS.inputTokens.min).max(LIMITS.inputTokens.max),
        outputTokens: z.number().int().min(LIMITS.outputTokens.min).max(LIMITS.outputTokens.max),
        task: z.enum(TASKS),
        quality: z.enum(QUALITY_LEVELS),
        repeatedPrefixPercent: z.number().min(0).max(100),
        canWaitPercent: z.number().min(0).max(100),
        stated: z.array(z.enum(INTAKE_FIELDS)).describe("Fields the user gave explicitly. Leave out anything estimated or converted."),
      }),
    )
    .max(MAX_INTAKE_LINES),
});

export interface IntakeLine {
  line: WorkloadLine;
  inferred: IntakeField[];
}

export type IntakeResult = { ok: true; lines: IntakeLine[] } | { ok: false; reason: "invalid" | "not_a_workload" };

/** Every number in the text, with k/m/b suffixes expanded: "40k chats" gives 40000. */
export function numbersIn(text: string): Set<number> {
  const scale: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 };
  const found = new Set<number>();
  for (const [, digits, suffix] of text.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(k|m|b|thousand|million|billion)?\b/gi)) {
    const value = Number(digits!.replaceAll(",", ""));
    if (Number.isFinite(value)) found.add(Math.round(value * (scale[suffix?.toLowerCase() ?? ""] ?? 1)));
  }
  return found;
}

const NUMERIC_FIELDS: readonly IntakeField[] = [
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "repeatedPrefixPercent",
  "canWaitPercent",
];

/**
 * Validates raw model output and converts it to editable lines.
 *
 * The model's own claim that a number was "stated" is not trusted: if the number is not in the
 * user's text, we mark it as inferred so the user is asked to check it.
 */
export function parseIntake(raw: string, description: string): IntakeResult {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  const parsed = intakeOutputSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "invalid" };
  if (!parsed.data.is_llm_workload || parsed.data.lines.length === 0) return { ok: false, reason: "not_a_workload" };

  const mentioned = numbersIn(description);
  const lines = parsed.data.lines.map(({ stated, ...fields }, index): IntakeLine => {
    const confirmed = (field: IntakeField) =>
      stated.includes(field) && (!NUMERIC_FIELDS.includes(field) || mentioned.has(Number(fields[field])));
    return {
      line: newLine(`intake-${index + 1}`, {
        ...fields,
        usesCaching: getModel(fields.modelId).cache.mode === "automatic",
      }),
      inferred: INTAKE_FIELDS.filter((field) => !confirmed(field)),
    };
  });
  return { ok: true, lines };
}
