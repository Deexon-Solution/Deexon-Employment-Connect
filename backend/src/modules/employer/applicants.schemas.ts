import { lagosMoment, lagosParts } from "../../lib/lagos-time.js";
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
export const interviewSchema = z
  .object({
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}/, "Choose the interview date.")
      .refine((value) => !Number.isNaN(Date.parse(value.slice(0, 10))), "Choose a real date."),
    time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d/, "Enter the interview time as HH:mm."),
    mode: interviewMode,
    notes: z.string().trim().default(""),
  })
  .refine((value) => lagosMoment(value.date, value.time) > new Date(), {
    path: ["date"],
    message: "Choose an interview date and time that is not in the past.",
  });

/** Body for making an offer. */
export const offerSchema = z.object({
  role: z.string().trim().min(1, "Enter the role."),
  salaryTerms: z.string().trim().min(1, "Enter the salary terms."),
  // The form sends a plain Lagos date; older clients send a timestamp, so only its date counts.
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}/, "Choose the start date.")
    .refine(
      (value) => value.slice(0, 10) >= lagosParts(new Date()).date,
      "Choose today or a later start date.",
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
