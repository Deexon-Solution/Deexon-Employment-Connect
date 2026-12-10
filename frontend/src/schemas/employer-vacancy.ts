import { z } from "zod";

import { vacancyResponseSchema } from "@/schemas/contracts";
import { accommodationSchema, vacancySchema } from "@/schemas/data";
import type { Accommodation, EmployerVacancy, VacancyDraftInput, VacancyInput } from "@/types";
import { dateValue } from "./employer-dates";

export const pipelineStageSchema = z.enum([
  "NEW",
  "SHORTLISTED",
  "INTERVIEW",
  "OFFER",
  "PLACED",
  "NOT_SELECTED",
]);

export const moderationStatusSchema = z.enum([
  "DRAFT",
  "PENDING_REVIEW",
  "CHANGES_REQUESTED",
  "LIVE",
  "CLOSED",
]);

const draftAccommodationSchema = accommodationSchema
  .extend({
    sharing: z.enum(accommodationSchema.shape.sharing.options, { error: "Choose a room type." }),
    cost: z.enum(accommodationSchema.shape.cost.options, {
      error: "Choose an accommodation cost.",
    }),
    deductionAmount: z.number({ error: "Enter the deduction amount as a number." }),
    distance: z.enum(accommodationSchema.shape.distance.options, { error: "Choose the distance." }),
    distanceKm: z.number({ error: "Enter the distance in km as a number." }),
    meals: z.boolean({ error: "Say whether meals are included." }),
    utilities: z.boolean({ error: "Say whether utilities are included." }),
    transport: z.boolean({ error: "Say whether transport is included." }),
  })
  .partial();
const jobType = z.enum(vacancySchema.shape.jobType.options, { error: "Choose a job type." });
const closingDate = dateValue("Enter a valid closing date.");
const text = (error: string) => z.string({ error }).trim().min(1, error);

export const vacancyDraftInputSchema = z
  .object({
    title: z.string(),
    category: z.string(),
    description: z.string(),
    location: z.string(),
    jobType,
    requirements: z.array(z.string()),
    skills: vacancySchema.shape.skills,
    salaryTerms: z.string(),
    closingDate: z.string(),
    accommodation: draftAccommodationSchema,
  })
  .partial() satisfies z.ZodType<VacancyDraftInput>;

const accommodationInputSchema = z
  .object(
    {
      ...draftAccommodationSchema.shape,
      provided: z.boolean({ error: "Say whether the job includes accommodation." }),
    },
    { error: "Complete the accommodation section." },
  )
  .superRefine((room, ctx) => {
    if (!room.provided) {
      return;
    }

    const required = [
      ["sharing", "Choose shared or private accommodation."],
      ["cost", "Choose free or deducted from salary."],
      ["distance", "Choose the distance to work."],
      ["meals", "Say whether meals are included."],
      ["utilities", "Say whether utilities are included."],
      ["transport", "Say whether transport is included."],
    ] as const;
    for (const [field, message] of required) {
      if (room[field] === undefined) {
        ctx.addIssue({ code: "custom", path: [field], message });
      }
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
  })
  .transform((room): Accommodation => ({
    provided: room.provided,
    sharing: room.provided ? (room.sharing ?? "shared") : "shared",
    cost: room.provided ? (room.cost ?? "free") : "free",
    distance: room.provided ? (room.distance ?? "on_site") : "on_site",
    deductionAmount: room.provided && room.cost === "deducted" ? room.deductionAmount : undefined,
    distanceKm: room.provided && room.distance === "km" ? room.distanceKm : undefined,
    meals: room.provided && !!room.meals,
    utilities: room.provided && !!room.utilities,
    transport: room.provided && !!room.transport,
  }));

export const vacancyInputSchema = z.object({
  title: text("Enter the job title."),
  category: text("Choose the job category."),
  description: text("Describe the job.").max(1500, "Use no more than 1,500 characters."),
  location: text("Enter the job location."),
  jobType,
  requirements: z
    .array(text("Enter a requirement."), { error: "Add at least one requirement." })
    .min(1, "Add at least one requirement."),
  skills: z.array(z.string()).max(8, "Choose up to eight skills."),
  salaryTerms: text("Enter the salary terms."),
  closingDate,
  accommodation: accommodationInputSchema,
}) satisfies z.ZodType<VacancyInput>;

export const employerVacancySchema = vacancyResponseSchema.extend({
  title: z.string(),
  category: z.string(),
  description: z.string(),
  location: z.string(),
  salaryTerms: z.string(),
  closingDate: z.literal("").or(closingDate),
  moderationStatus: moderationStatusSchema,
  moderationNote: z.string().optional(),
  requirements: z.array(z.string()),
  applicantCounts: z.record(pipelineStageSchema, z.number().int().nonnegative()),
  updatedAt: dateValue("Enter a valid update date."),
  draftInput: vacancyDraftInputSchema.optional(),
}) satisfies z.ZodType<EmployerVacancy>;
