import { z } from "zod";

const dateString = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date.");

export const accommodationSchema = z.object({
  provided: z.boolean(),
  sharing: z.enum(["shared", "private"]),
  cost: z.enum(["free", "deducted"]),
  deductionAmount: z.number().nonnegative().optional(),
  distance: z.enum(["on_site", "walking", "km"]),
  distanceKm: z.number().nonnegative().optional(),
  meals: z.boolean(),
  utilities: z.boolean(),
  transport: z.boolean(),
});

export const vacancySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  employerId: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  location: z.string().min(1),
  jobType: z.enum(["Full-time", "Part-time", "Contract", "Internship"]),
  salaryTerms: z.string().min(1),
  skills: z.array(z.string()).max(8),
  postedDate: dateString,
  closingDate: dateString,
  status: z.enum(["OPEN", "CLOSED", "DRAFT"]),
  accommodation: accommodationSchema,
  description: z.string().min(1),
  ownVacancy: z.boolean().optional(),
});

export const employerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  verificationStatus: z.enum(["VERIFIED", "PENDING", "REJECTED"]),
  averageRating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  /** A photo or logo the business uploaded; shown on job cards when present. */
  logoUrl: z.string().url().nullable().optional(),
});

export const interviewSchema = z.object({
  date: dateString,
  time: z.string().min(1),
  mode: z.enum(["VIDEO", "PHONE", "IN_PERSON"]),
  notes: z.string(),
});

export const offerSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  salaryTerms: z.string().min(1),
  startDate: dateString,
  accommodationTerms: z.string().min(1),
});

export const placementSchema = z.object({
  id: z.string().min(1),
  confirmed: z.boolean(),
  confirmedAt: dateString.optional(),
});

const applicationStatusSchema = z.enum([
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

export const applicationSchema = z.object({
  id: z.string().min(1),
  vacancyId: z.string().min(1),
  seekerId: z.string().min(1),
  status: applicationStatusSchema,
  appliedAt: dateString,
  updatedAt: dateString,
  statusHistory: z.array(
    z.object({ status: applicationStatusSchema, date: dateString, note: z.string().optional() }),
  ),
  interview: interviewSchema.optional(),
  offer: offerSchema.optional(),
  placement: placementSchema.optional(),
});

export const notificationSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  message: z.string().min(1),
  read: z.boolean(),
  createdAt: dateString,
  href: z.string().optional(),
});

export const notificationPreferenceSchema = z.object({
  event: z.string().min(1),
  label: z.string().min(1),
  enabled: z.boolean(),
  locked: z.boolean().optional(),
  explanation: z.string().optional(),
});

export type AccommodationData = z.infer<typeof accommodationSchema>;
export type VacancyData = z.infer<typeof vacancySchema>;
export type EmployerData = z.infer<typeof employerSchema>;
export type ApplicationData = z.infer<typeof applicationSchema>;
export type InterviewData = z.infer<typeof interviewSchema>;
export type OfferData = z.infer<typeof offerSchema>;
export type PlacementData = z.infer<typeof placementSchema>;
export type NotificationData = z.infer<typeof notificationSchema>;
export type NotificationPreferenceData = z.infer<typeof notificationPreferenceSchema>;
