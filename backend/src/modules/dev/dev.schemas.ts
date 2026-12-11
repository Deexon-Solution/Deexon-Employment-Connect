import { z } from "zod";

/** Development-only verification decision for an employer. */
export const devEmployerVerificationSchema = z.object({
  status: z.enum(["VERIFIED", "REJECTED", "CHANGES_REQUESTED"]),
  note: z.string().trim().max(500).optional(),
});

/** Development-only moderation decision for a vacancy. */
export const devVacancyModerationSchema = z.object({
  status: z.enum(["LIVE", "CHANGES_REQUESTED", "CLOSED"]),
  note: z.string().trim().max(500).optional(),
});

/** Route params for dev moderation endpoints. */
export const devIdParamSchema = z.object({
  id: z.string().min(1, "Provide an id."),
});
