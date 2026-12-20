import { beforeEach, describe, expect, it, vi } from "vitest";
import { connectPglite, type Db } from "@/lib/server/db";
import { SCHEMA_STATEMENTS } from "@/lib/server/schema";

const create = vi.hoisted(() => vi.fn());
vi.mock("@anthropic-ai/sdk", async (importOriginal) => {
  const { default: Real } = await importOriginal<typeof import("@anthropic-ai/sdk")>();
  class Fake {
    static APIError = Real.APIError;
    static APIConnectionTimeoutError = Real.APIConnectionTimeoutError;
    messages = { create };
  }
  return { default: Fake };
});

const { default: Anthropic } = await import("@anthropic-ai/sdk");
const { extractWorkload } = await import("@/lib/server/intake");

const reply = (text: string, stop_reason = "end_turn") => ({
  stop_reason,
  content: [{ type: "thinking", thinking: "", signature: "" }, { type: "text", text }],
  usage: { input_tokens: 2_000, output_tokens: 500 },
});
const good = JSON.stringify({
  is_llm_workload: true,
  lines: [{ name: "Bot", modelId: "gpt-4o", requestsPerMonth: 1000, inputTokens: 500, outputTokens: 100, task: "chat", quality: "good_enough", repeatedPrefixPercent: 0, canWaitPercent: 0, stated: [] }],
});

let db: Db;
const spent = async () => Number((await db.query<{ reserved_usd: string }>("SELECT reserved_usd FROM llm_spend"))[0]?.reserved_usd ?? 0);

beforeEach(async () => {
  create.mockReset();
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.stubEnv("INTAKE_MODEL", "claude-haiku-5-5");
  vi.stubEnv("INTAKE_DAILY_CAP_USD", "3");
  db = await connectPglite();
  for (const statement of SCHEMA_STATEMENTS) await db.query(statement);
});

describe("extractWorkload", () => {
  it("returns lines and charges only the tokens used", async () => {
    create.mockResolvedValue(reply(good));
    expect((await extractWorkload(db, "a bot on gpt-4o")).ok).toBe(true);
    // 2,000 x $0.10 + 500 x $0.50 per 1M
    expect(await spent()).toBeCloseTo(0.00045, 8);
  });

  it("is off, without calling the API, when there is no key", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    expect(await extractWorkload(db, "a bot")).toEqual({ ok: false, reason: "disabled" });
    expect(create).not.toHaveBeenCalled();
  });

  it("refuses to call the API once the daily budget is gone", async () => {
    vi.stubEnv("INTAKE_DAILY_CAP_USD", "0.0001");
    expect(await extractWorkload(db, "a bot")).toEqual({ ok: false, reason: "budget" });
    expect(create).not.toHaveBeenCalled();
  });

  it("reports a timeout and keeps the reservation, since the call may still be billed", async () => {
    create.mockRejectedValue(new Anthropic.APIConnectionTimeoutError());
    expect(await extractWorkload(db, "a bot")).toEqual({ ok: false, reason: "timeout" });
    expect(await spent()).toBeGreaterThan(0.001);
  });

  it.each([
    ["malformed output", reply("not json")],
    ["output cut off by the token limit", reply(good, "max_tokens")],
    ["a refusal", reply("", "refusal")],
  ])("reports %s as invalid", async (_name, response) => {
    create.mockResolvedValue(response);
    expect(await extractWorkload(db, "a bot")).toEqual({ ok: false, reason: "invalid" });
  });
});
