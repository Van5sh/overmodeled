import { z } from "zod";
import { MODEL_IDS, PROVIDERS, QUALITY_LEVELS, TASKS, getModel } from "./catalog";

export const MAX_LINES = 10;
export const LIMITS = {
  requestsPerMonth: { min: 1, max: 10_000_000_000 },
  inputTokens: { min: 1, max: 1_000_000 },
  outputTokens: { min: 0, max: 128_000 },
} as const;

const integer = ({ min, max }: { min: number; max: number }) =>
  z
    .number({ error: "Enter a number" })
    .int("Use a whole number")
    .min(min, `Enter ${min.toLocaleString("en-US")} or more`)
    .max(max, `Enter ${max.toLocaleString("en-US")} or less`);
const percent = z.number({ error: "Enter a number" }).min(0, "Enter 0 to 100").max(100, "Enter 0 to 100");

export const workloadLineSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().trim().min(1, "Give this workload a name").max(60, "Keep the name under 60 characters"),
  modelId: z.enum(MODEL_IDS),
  requestsPerMonth: integer(LIMITS.requestsPerMonth),
  inputTokens: integer(LIMITS.inputTokens),
  outputTokens: integer(LIMITS.outputTokens),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY_LEVELS),
  /** Share of input tokens that is the same on every request. */
  repeatedPrefixPercent: percent,
  /** Share of requests that can wait up to 24 hours. */
  canWaitPercent: percent,
  /** Already using these today? Then they are part of the current bill, not a saving. */
  usesCaching: z.boolean(),
  usesBatch: z.boolean(),
});

export const workloadSchema = z.object({
  lines: z.array(workloadLineSchema).min(1, "Add at least one workload").max(MAX_LINES),
  allowedProviders: z.array(z.enum(PROVIDERS)).min(1, "Allow at least one provider"),
});

export type WorkloadLine = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;

export function newLine(id: string, overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  const modelId = overrides.modelId ?? "gpt-4o";
  return {
    id,
    name: "Chat assistant",
    modelId,
    requestsPerMonth: 100_000,
    inputTokens: 2_000,
    outputTokens: 400,
    task: "chat",
    quality: "good_enough",
    repeatedPrefixPercent: 50,
    canWaitPercent: 0,
    usesCaching: getModel(modelId).cache.mode === "automatic",
    usesBatch: false,
    ...overrides,
  };
}
