export const SITE_NAME = "Overmodeled";

/** Public origin. Vercel provides the production domain when no explicit URL is set. */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

export const today = (): string => new Date().toISOString().slice(0, 10);
