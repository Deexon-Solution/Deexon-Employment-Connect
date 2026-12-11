import { z } from "zod";

const interviewMode = z.enum(["VIDEO", "PHONE", "IN_PERSON"]);
const applicationStatus = z.enum([
  "SUBMITTED",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "INTERVIEW_COMPLETED",
  "OFFER",
  "PLACEMENT",
  "WITHDRAWN",
  "REJECTED",
  "OFFER_DECLINED",
]);
const pipelineStage = z.enum([
  "NEW",
  "SHORTLISTED",
  "INTERVIEW",
  "OFFER",
  "PLACED",
  "NOT_SELECTED",
]);

/** Body for scheduling or rescheduling an interview. */
export const interviewSchema = z.object({
  date: z
    .string()
    .datetime({ offset: true })
    .refine(
      (value) => new Date(value) > new Date(),
      "Choose an interview date and time that is not in the past.",
    ),
  time: z.string().min(1, "Enter the interview time."),
  mode: interviewMode,
  notes: z.string().trim().min(1, "Enter interview details."),
});

/** Body for making an offer. */
export const offerSchema = z.object({
  role: z.string().trim().min(1, "Enter the role."),
  salaryTerms: z.string().trim().min(1, "Enter the salary terms."),
  startDate: z
    .string()
    .datetime({ offset: true })
    .refine(
      (value) => new Date(value) > new Date(),
      "Choose a start date that is not in the past.",
    ),
  accommodationTerms: z.string().trim().min(1, "Enter the accommodation terms."),
});

/** Body for moving an application through the employer pipeline. */
export const moveApplicationSchema = z.object({
  to: applicationStatus,
  note: z.string().trim().optional(),
});

/** Query parameters for listing employer applicants. */
export const employerApplicantQuerySchema = z.object({
  vacancyId: z.string().optional(),
  stage: pipelineStage.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

export type InterviewInput = z.infer<typeof interviewSchema>;
export type OfferInput = z.infer<typeof offerSchema>;
export type MoveApplicationInput = z.infer<typeof moveApplicationSchema>;
export type EmployerApplicantQuery = z.infer<typeof employerApplicantQuerySchema>;
