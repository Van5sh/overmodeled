import { PROVIDERS } from "./catalog";
import { analyse, type Report } from "./engine";
import { newLine } from "./workload";

/** The worked example on the landing page. Computed by the real engine, never typed in. */
export function exampleReport(date: string): Report {
  return analyse(
    {
      allowedProviders: [...PROVIDERS],
      lines: [
        newLine("support", {
          name: "Support bot",
          modelId: "claude-opus-5-5",
          task: "chat",
          requestsPerMonth: 160_000,
          inputTokens: 3_000,
          outputTokens: 300,
          repeatedPrefixPercent: 70,
          usesCaching: false,
        }),
        newLine("agent", {
          name: "Coding agent",
          modelId: "claude-opus-5-5",
          task: "agentic",
          quality: "frontier",
          requestsPerMonth: 60_000,
          inputTokens: 12_000,
          outputTokens: 900,
          repeatedPrefixPercent: 70,
          usesCaching: false,
        }),
      ],
    },
    date,
  );
}
