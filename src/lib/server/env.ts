import "server-only";

const read = (name: string): string | undefined => process.env[name]?.trim() || undefined;

export const env = {
  databaseUrl: () => read("DATABASE_URL"),
  anthropicApiKey: () => read("ANTHROPIC_API_KEY"),
  intakeModel: () => read("INTAKE_MODEL") ?? "claude-haiku-5-5",
  intakeDailyCapUsd: () => read("INTAKE_DAILY_CAP_USD"),
  resendApiKey: () => read("RESEND_API_KEY"),
  emailFrom: () => read("EMAIL_FROM"),
  ipHashSecret: () => read("IP_HASH_SECRET"),
};
