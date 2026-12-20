import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getModel, priceFor } from "../catalog";
import { INTAKE_SYSTEM_PROMPT, intakeUserMessage } from "../intake/prompt";
import { intakeOutputSchema, parseIntake, type IntakeLine } from "../intake/schema";
import { today } from "../site";
import type { Db } from "./db";
import { env } from "./env";
import { dailyCapUsd, isIntakeModel, reserveSpend, settleSpend, worstCaseCostUsd } from "./spend-cap";

const MAX_OUTPUT_TOKENS = 4_000;
const TIMEOUT_MS = 20_000;
/** Allowance for the output schema and message framing that the API adds to the prompt. */
const OVERHEAD_BYTES = 12_000;

export type IntakeFailure = "disabled" | "budget" | "timeout" | "unavailable" | "invalid" | "not_a_workload";
export type IntakeOutcome = { ok: true; lines: IntakeLine[] } | { ok: false; reason: IntakeFailure };

export async function extractWorkload(db: Db, description: string): Promise<IntakeOutcome> {
  const apiKey = env.anthropicApiKey();
  const model = env.intakeModel();
  if (!apiKey || !isIntakeModel(model)) return { ok: false, reason: "disabled" };

  const userMessage = intakeUserMessage(description);
  const day = today();
  const inputBytes = Buffer.byteLength(INTAKE_SYSTEM_PROMPT + userMessage) + OVERHEAD_BYTES;
  const reserved = worstCaseCostUsd(model, inputBytes, MAX_OUTPUT_TOKENS, day);
  if (!(await reserveSpend(db, day, reserved, dailyCapUsd(env.intakeDailyCapUsd())))) return { ok: false, reason: "budget" };

  // No automatic retries: each one would spend money that was never reserved.
  const client = new Anthropic({ apiKey, timeout: TIMEOUT_MS, maxRetries: 0 });
  try {
    const response = await client.messages.create({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      system: [{ type: "text", text: INTAKE_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: userMessage }],
      output_config: { effort: "low", format: zodOutputFormat(intakeOutputSchema) },
    });

    const price = priceFor(getModel(model), inputBytes, day);
    const { usage } = response;
    const actual =
      (usage.input_tokens * price.input +
        (usage.cache_creation_input_tokens ?? 0) * (price.cacheWrite ?? price.input) +
        (usage.cache_read_input_tokens ?? 0) * (price.cacheRead ?? price.input) +
        usage.output_tokens * price.output) /
      1_000_000;
    await settleSpend(db, day, reserved, actual);

    if (response.stop_reason !== "end_turn") return { ok: false, reason: "invalid" };
    const text = response.content.find((block) => block.type === "text")?.text ?? "";
    return parseIntake(text, description);
  } catch (error) {
    // The reservation is kept on failure, because a timed-out call may still be billed.
    if (error instanceof Anthropic.APIConnectionTimeoutError) return { ok: false, reason: "timeout" };
    if (error instanceof Anthropic.APIError) {
      console.error("intake: API error", { status: error.status, type: error.name });
      return { ok: false, reason: "unavailable" };
    }
    throw error;
  }
}
