import { z } from "zod";

export const LEAD_KINDS = ["save", "call", "price_alert"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];
export const SPEND_BANDS = ["Under $500", "$500 to $2,000", "$2,000 to $10,000", "$10,000 to $50,000", "Over $50,000"] as const;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined);

export const leadSchema = z.object({
  reportId: z.string().max(20),
  kind: z.enum(LEAD_KINDS),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address")),
  company: optionalText(120),
  role: optionalText(80),
  spendBand: z
    .union([z.enum(SPEND_BANDS), z.literal("")])
    .optional()
    .transform((v) => v || undefined),
  /** Hidden field. People never see it; simple bots fill it in. */
  website: z.string().max(200).optional(),
});
export type Lead = z.infer<typeof leadSchema>;
