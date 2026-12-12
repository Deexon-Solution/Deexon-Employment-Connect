import { z } from "zod";

const jobTypeSchema = z.enum(["Full-time", "Part-time", "Contract", "Internship"]);
const text = (error: string) => z.string({ error }).trim().min(1, error);
const booleanQuery = z.enum(["true", "false"]).transform((value) => value === "true");

/** Accommodation fields accepted while saving an incomplete vacancy draft; all optional. */
const draftAccommodationSchema = z
  .object({
    provided: z.boolean().optional(),
    sharing: z.enum(["shared", "private"]).optional(),
    cost: z.enum(["free", "deducted"]).optional(),
    deductionAmount: z.number().nonnegative().optional(),
    distance: z.enum(["on_site", "walking", "km"]).optional(),
    distanceKm: z.number().nonnegative().optional(),
    meals: z.boolean().optional(),
    utilities: z.boolean().optional(),
    transport: z.boolean().optional(),
  })
  .optional();

/** Partial body accepted while saving an incomplete vacancy draft. */
export const vacancyDraftInputSchema = z.object({
  title: z.string().trim().max(100, "Use up to 100 characters.").optional(),
  category: z.string().trim().optional(),
  description: z.string().max(1500, "Use no more than 1,500 characters.").optional(),
  location: z.string().trim().max(120, "Use up to 120 characters.").optional(),
  jobType: jobTypeSchema.optional(),
  requirements: z.array(z.string().trim().min(1, "Enter a requirement.")).max(20).optional(),
  skills: z.array(z.string()).max(8, "Choose up to eight skills.").optional(),
  salaryTerms: z.string().trim().max(120, "Use up to 120 characters.").optional(),
  closingDate: z.string().optional(),
  accommodation: draftAccommodationSchema,
});

/** Complete accommodation input required to submit a vacancy for moderation. */
const accommodationInputSchema = z
  .object({
    provided: z.boolean(),
    sharing: z.enum(["shared", "private"]),
    cost: z.enum(["free", "deducted"]),
    deductionAmount: z.number().nonnegative().optional(),
    distance: z.enum(["on_site", "walking", "km"]),
    distanceKm: z.number().nonnegative().optional(),
    meals: z.boolean(),
    utilities: z.boolean(),
    transport: z.boolean(),
  })
  .superRefine((room, ctx) => {
    if (!room.provided) {
      return;
    }
    if (room.cost === "deducted" && (room.deductionAmount ?? 0) <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["deductionAmount"],
        message: "Add the deduction amount.",
      });
    }
    if (room.distance === "km" && (room.distanceKm ?? 0) <= 0) {
      ctx.addIssue({ code: "custom", path: ["distanceKm"], message: "Add the distance in km." });
    }
  });

/** Complete vacancy body required to submit a draft for moderation. */
export const vacancyInputSchema = z.object({
  title: text("Enter the job title."),
  category: text("Choose the job category."),
  description: text("Describe the job.").max(1500, "Use no more than 1,500 characters."),
  location: text("Enter the job location."),
  jobType: jobTypeSchema,
  requirements: z
    .array(text("Enter a requirement."), { error: "Add at least one requirement." })
    .min(1, "Add at least one requirement."),
  skills: z.array(z.string()).max(8, "Choose up to eight skills."),
  salaryTerms: text("Enter the salary terms."),
  closingDate: z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid closing date."),
  accommodation: accommodationInputSchema,
});

/** Pagination and moderation filter for the employer's vacancy list. */
export const vacancyQuerySchema = z.object({
  status: z.enum(["DRAFT", "PENDING_REVIEW", "CHANGES_REQUESTED", "LIVE", "CLOSED"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Public search filters accepted by `GET /v1/vacancies`. */
export const publicVacancyQuerySchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  location: z.string().optional(),
  jobType: jobTypeSchema.optional(),
  skills: z.string().optional(),
  accommodationProvided: booleanQuery.optional(),
  accommodationSharing: z.enum(["shared", "private"]).optional(),
  accommodationCost: z.enum(["free", "deducted"]).optional(),
  distance: z.enum(["on_site", "walking", "km"]).optional(),
  maxDistanceKm: z.coerce.number().int().nonnegative().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Skill autocomplete query; omitting both fields returns the full sorted taxonomy. */
export const skillQuerySchema = z.object({
  q: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(20).optional(),
});

/** Route param for a single vacancy by locked id. */
export const vacancyIdParamSchema = z.object({
  id: z.string().min(1, "Provide a vacancy id."),
});

/** Route param for a public vacancy addressed by id or slug. */
export const vacancyLookupParamSchema = z.object({
  idOrSlug: z.string().min(1, "Provide a vacancy id or slug."),
});

/** Route param for a public employer profile. */
export const employerIdParamSchema = z.object({
  id: z.string().min(1, "Provide an employer id."),
});
