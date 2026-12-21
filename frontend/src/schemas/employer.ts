import { z } from "zod";

import { employerSignUpSchema } from "@/schemas/auth";
import type {
  BusinessSetupInput,
  EmployerDashboard,
  EmployerDocument,
  EmployerDocumentInput,
  EmployerNotificationChoice,
  EmployerNotificationPreference,
  EmployerProfile,
} from "@/types";
import { dateValue } from "./employer-dates";

export * from "./employer-applicants";
export * from "./employer-vacancy";

const text = (error: string) => z.string({ error }).trim().min(1, error);
const count = z.number().int().nonnegative();

export const businessSetupSchema = z.object({
  businessName: text("Enter your business name."),
  registrationNumber: z.string().trim().optional(),
  industry: text("Choose your industry."),
  description: text("Describe what your business does.").max(600, "Use up to 600 characters."),
  address: text("Enter your business address."),
  city: text("Enter your city."),
  state: text("Choose your state."),
  contactName: text("Enter the contact person's name."),
  contactPhone: employerSignUpSchema.shape.phone,
  contactEmail: z.email({ error: "Enter a valid contact email address." }),
  website: z
    .url({ protocol: /^https?$/, error: "Enter a valid website URL." })
    .or(z.literal(""))
    .optional(),
}) satisfies z.ZodType<BusinessSetupInput>;

export const employerVerificationStatusSchema = z.enum([
  "NOT_SUBMITTED",
  "PENDING",
  "CHANGES_REQUESTED",
  "VERIFIED",
  "REJECTED",
]);

export const employerDocumentInputSchema = z.object({
  name: z.string().trim().min(1, "Choose a document."),
  kind: z.enum(["CAC_CERTIFICATE", "ID", "OTHER"]),
  size: z
    .number()
    .int()
    .positive("Choose a file that isn't empty.")
    .max(5_000_000, "Choose a file up to 5 MB."),
}) satisfies z.ZodType<EmployerDocumentInput>;

export const employerDocumentSchema = employerDocumentInputSchema.extend({
  id: z.string().min(1),
  uploadedAt: dateValue("Enter a valid upload date."),
  status: z.enum(["UPLOADED", "ACCEPTED", "REJECTED"]),
}) satisfies z.ZodType<EmployerDocument>;

export const employerProfileSchema = businessSetupSchema.extend({
  id: z.string().min(1),
  verificationStatus: employerVerificationStatusSchema,
  verificationNote: z.string().optional(),
  documents: z.array(employerDocumentSchema),
  averageRating: z.number().min(0).max(5),
  reviewCount: count,
}) satisfies z.ZodType<EmployerProfile>;

export const employerDashboardSchema = z.object({
  counts: z.object({
    liveJobs: count,
    inReview: count,
    newApplicants: count,
    interviewsThisWeek: count,
    offersWaiting: count,
    placementsToConfirm: count,
  }),
  attention: z.array(z.object({ kind: z.string(), label: z.string(), href: z.string() })),
}) satisfies z.ZodType<EmployerDashboard>;

/** Validates the hiring updates that can send an employer notification. */
export const employerNotificationEventSchema = z.enum([
  "NEW_APPLICANT",
  "OFFER_ANSWERED",
  "INTERVIEW_REMINDER",
  "PLACEMENT_CONFIRMED",
]);

/** Validates one employer notification preference returned by the API. */
export const employerNotificationPreferenceSchema = z.object({
  event: employerNotificationEventSchema,
  label: z.string().trim().min(1),
  enabled: z.boolean(),
  explanation: z.string().optional(),
}) satisfies z.ZodType<EmployerNotificationPreference>;

/** Validates the on-off choice sent when saving notification preferences. */
export const employerNotificationChoiceSchema = z.object({
  event: employerNotificationEventSchema,
  enabled: z.boolean(),
}) satisfies z.ZodType<EmployerNotificationChoice>;

/** Validates the full saved list of employer notification preferences. */
export const employerNotificationPreferencesSchema = z.array(employerNotificationPreferenceSchema);
