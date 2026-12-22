import { z } from "zod";

import { applicationResponseSchema, seekerProfileSchema } from "@/schemas/contracts";
import { interviewSchema as storedInterview, offerSchema as storedOffer } from "@/schemas/data";
import type {
  Applicant,
  EmployerInterview,
  EmployerOffer,
  EmployerPlacement,
  Interview,
  OfferInput,
  PlacementConfirmations,
  WorkerReview,
  WorkerReviewInput,
} from "@/types";
import { dateValue, upcomingDate } from "./employer-dates";

export const interviewSchema = z.object({
  date: upcomingDate("Choose the interview date."),
  time: z.iso.time({ precision: -1, error: "Enter the interview time." }),
  mode: z.enum(storedInterview.shape.mode.options, { error: "Choose how you will meet." }),
  notes: z.string().trim(),
}) satisfies z.ZodType<Interview>;

export const offerSchema = z.object({
  role: z.string().trim().min(1, "Enter the role."),
  salaryTerms: z.string().trim().min(1, "Enter the salary terms."),
  startDate: upcomingDate("Choose the start date."),
  accommodationTerms: z.string().trim().min(1, "Enter the accommodation terms."),
}) satisfies z.ZodType<OfferInput>;

export const applicantSchema = z.object({
  application: applicationResponseSchema,
  seeker: seekerProfileSchema
    .pick({
      fullName: true,
      location: true,
      skills: true,
      experience: true,
      education: true,
      needsAccommodation: true,
      accommodationSharing: true,
      documents: true,
      educationHistory: true,
      experienceHistory: true,
    })
    .extend({ profileId: seekerProfileSchema.shape.id }),
}) satisfies z.ZodType<Applicant>;

export const employerInterviewSchema = applicantSchema.extend({
  application: applicationResponseSchema.extend({ interview: storedInterview }),
}) satisfies z.ZodType<EmployerInterview>;

export const employerOfferSchema = applicantSchema.extend({
  application: applicationResponseSchema.extend({ offer: storedOffer }),
}) satisfies z.ZodType<EmployerOffer>;

export const placementConfirmationsSchema = z.object({
  employer: z.boolean(),
  seeker: z.boolean(),
}) satisfies z.ZodType<PlacementConfirmations>;

export const employerPlacementSchema = applicantSchema.extend({
  application: applicationResponseSchema.extend({
    placement: applicationResponseSchema.shape.placement.unwrap(),
  }),
  confirmations: placementConfirmationsSchema,
}) satisfies z.ZodType<EmployerPlacement>;

export const workerReviewSchema = z.object({
  rating: z
    .number({ error: "Choose a rating from 1 to 5." })
    .int("Choose a whole number from 1 to 5.")
    .min(1, "Choose a rating from 1 to 5.")
    .max(5, "Choose a rating from 1 to 5."),
  comment: z.string().trim().min(1, "Add a comment about your experience."),
  performance: z.string().trim().min(1, "Describe the worker's skills or job performance."),
});

export const workerReviewInputSchema = workerReviewSchema.extend({
  placementId: z.string().min(1, "Choose a placement to review."),
}) satisfies z.ZodType<WorkerReviewInput>;

export const workerReviewResponseSchema = workerReviewInputSchema.extend({
  id: z.string().min(1),
  seekerProfileId: z.string().min(1),
  status: z.enum(["VISIBLE", "REPORTED", "HIDDEN"]),
  createdAt: dateValue("Enter a valid review date."),
}) satisfies z.ZodType<WorkerReview>;
