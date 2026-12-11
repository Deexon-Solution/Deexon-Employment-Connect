import { z } from "zod";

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

/** Body for applying to a vacancy. */
export const applySchema = z.object({
  vacancyId: z.string().min(1, "Provide a vacancy id."),
  coverNote: z.string().trim().optional(),
  cvDocumentId: z.string().min(1, "Provide a CV document id.").optional(),
});

/** Body for moving an application through the employer pipeline. */
export const moveApplicationSchema = z.object({
  to: applicationStatus,
  note: z.string().trim().optional(),
});

/** Query parameters for listing applications. */
export const applicationQuerySchema = z.object({
  status: applicationStatus.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Query parameters for listing employer applicants. */
export const employerApplicantQuerySchema = z.object({
  vacancyId: z.string().optional(),
  stage: z.enum(["NEW", "SHORTLISTED", "INTERVIEW", "OFFER", "PLACED", "NOT_SELECTED"]).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

export type ApplyInput = z.infer<typeof applySchema>;
export type MoveApplicationInput = z.infer<typeof moveApplicationSchema>;

/** Vacancy or application id in the request path. */
export const applicationIdParamSchema = z.object({
  id: z.string().min(1, "Provide an application id."),
});

export const acceptOfferParamSchema = applicationIdParamSchema;
export const declineOfferParamSchema = applicationIdParamSchema;
export const confirmPlacementParamSchema = applicationIdParamSchema;
export const withdrawParamSchema = applicationIdParamSchema;
