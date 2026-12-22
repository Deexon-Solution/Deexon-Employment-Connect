import { z } from "zod";

/** A month written as YYYY-MM, the way `<input type="month">` sends it. */
const month = z
  .string()
  .trim()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a month.");

/** Most entries one seeker can keep. */
export const MAX_EXPERIENCE_ENTRIES = 15;

const experienceFields = z.object({
  title: z.string().trim().min(1, "Enter the role or skill.").max(160),
  organisation: z.string().trim().min(1, "Enter where you did it.").max(160),
  field: z.string().trim().max(80).optional().default(""),
  startMonth: month.optional().or(z.literal("")),
  endMonth: month.optional().or(z.literal("")),
  isCurrent: z.boolean().default(false),
  description: z.string().trim().min(1, "Describe what you did.").max(3000),
});

/** Dates are optional, but a finish month cannot come before the start month. */
function datesMakeSense(
  value: { startMonth?: string; endMonth?: string; isCurrent: boolean },
  context: z.RefinementCtx,
): void {
  if (!value.isCurrent && value.startMonth && value.endMonth && value.endMonth < value.startMonth) {
    context.addIssue({
      code: "custom",
      path: ["endMonth"],
      message: "The finish month cannot be before the start month.",
    });
  }
}

/** Body for adding or replacing an experience entry. */
export const experienceEntrySchema = experienceFields.superRefine(datesMakeSense);

/** Parsed experience entry input. */
export type ExperienceEntryInput = z.infer<typeof experienceEntrySchema>;

/** Route param for one experience entry. */
export const experienceParamSchema = z.object({
  id: z.string().min(1, "Provide an experience entry id."),
});
