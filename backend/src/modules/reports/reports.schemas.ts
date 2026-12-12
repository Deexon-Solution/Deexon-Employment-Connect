import { z } from "zod";

/** Fixed list of reasons accepted when reporting a review or a listing. */
export const REPORT_REASONS = [
  "spam_or_scam",
  "offensive_or_abusive",
  "fake_or_misleading",
  "other",
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

/** Body for reporting a review or a listing. */
export const reportItemSchema = z.object({
  reason: z.enum(REPORT_REASONS, {
    error: "Choose a valid reason.",
  }),
  details: z.string().trim().max(1000, "Details must be no more than 1,000 characters.").optional(),
});

/** Parsed report body. */
export type ReportInput = z.infer<typeof reportItemSchema>;
