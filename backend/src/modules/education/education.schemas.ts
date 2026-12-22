import { z } from "zod";

/** A month written as YYYY-MM, the way `<input type="month">` sends it. */
const month = z
  .string()
  .trim()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a month.");

/** Most entries one seeker can keep. */
export const MAX_EDUCATION_ENTRIES = 10;

const educationFields = z.object({
  institution: z.string().trim().min(1, "Enter the school or institution.").max(160),
  qualification: z.string().trim().min(1, "Enter the qualification or course.").max(160),
  location: z.string().trim().min(1, "Enter where it is.").max(120),
  startMonth: month,
  endMonth: month.optional().or(z.literal("")),
  isCurrent: z.boolean().default(false),
  details: z.string().trim().max(2000).optional().default(""),
});

/** Checks the finish month is given unless still studying, and is not before the start. */
function datesMakeSense(
  value: { startMonth: string; endMonth?: string; isCurrent: boolean },
  context: z.RefinementCtx,
): void {
  if (value.isCurrent) {
    return;
  }
  if (!value.endMonth) {
    context.addIssue({
      code: "custom",
      path: ["endMonth"],
      message: "Choose when you finished, or tick that you are still studying here.",
    });
    return;
  }
  if (value.endMonth < value.startMonth) {
    context.addIssue({
      code: "custom",
      path: ["endMonth"],
      message: "The finish month cannot be before the start month.",
    });
  }
}

/** Body for adding or replacing an education entry. */
export const educationEntrySchema = educationFields.superRefine(datesMakeSense);

/** Parsed education entry input. */
export type EducationEntryInput = z.infer<typeof educationEntrySchema>;

/** Route param for one education entry. */
export const educationParamSchema = z.object({
  id: z.string().min(1, "Provide an education entry id."),
});
