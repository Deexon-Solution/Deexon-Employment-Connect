import { z } from "zod";

import { pageInfoSchema } from "@/schemas/contracts";

/** Validates the shared pagination block in admin list responses. */
export const adminPageInfoSchema = pageInfoSchema;

/** Builds a paged admin response schema for one row type. */
export function adminPageSchema<T extends z.ZodType>(rowSchema: T) {
  return z.object({ items: z.array(rowSchema), pageInfo: pageInfoSchema });
}

/** Validates one employer row in the verification queue. */
export const adminEmployerSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  location: z.string().nullable(),
  contactPerson: z.string().nullable(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  verificationStatus: z.string(),
  verificationNote: z.string().nullable(),
  suspendedAt: z.string().nullable(),
  documentCount: z.number(),
  updatedAt: z.string(),
});

/** Validates one signed verification document. */
export const adminEmployerDocumentSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.string(),
  size: z.number(),
  status: z.string(),
  rejectionReason: z.string().nullable(),
  uploadedAt: z.string(),
  url: z.string(),
  urlExpiresAt: z.string(),
});

/** Validates one employer decision-history entry. */
export const adminEmployerHistorySchema = z.object({
  id: z.string(),
  action: z.string(),
  note: z.string().nullable(),
  createdAt: z.string(),
});

/** Validates the employer detail payload opened in the side panel. */
export const adminEmployerDetailSchema = z.object({
  employer: adminEmployerSchema,
  business: z.object({
    registrationNumber: z.string().nullable(),
    industry: z.string().nullable(),
    description: z.string().nullable(),
    address: z.string().nullable(),
    state: z.string().nullable(),
    website: z.string().nullable(),
  }),
  documents: z.array(adminEmployerDocumentSchema),
  history: z.array(adminEmployerHistorySchema),
});

/** Validates the result of an employer verification decision. */
export const employerDecisionSchema = z.object({
  id: z.string(),
  verificationStatus: z.string(),
  verificationNote: z.string().nullable(),
});

/** Validates the result of suspending or reinstating an employer. */
export const suspensionDecisionSchema = z.object({
  id: z.string(),
  verificationStatus: z.string(),
  suspendedAt: z.string().nullable(),
  suspensionNote: z.string().nullable(),
});

/** Validates one job row in the moderation queue. */
export const adminJobSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  location: z.string(),
  status: z.string(),
  moderationStatus: z.string(),
  moderationNote: z.string().nullable(),
  employerName: z.string(),
  employerVerificationStatus: z.string(),
  updatedAt: z.string(),
});

/** Validates accommodation terms submitted with a job. */
export const adminAccommodationSchema = z.object({
  provided: z.boolean(),
  sharing: z.string(),
  cost: z.string(),
  distance: z.string(),
  meals: z.boolean(),
  utilities: z.boolean(),
  transport: z.boolean(),
  deductionAmount: z.number().optional(),
  distanceKm: z.number().optional(),
});

/** Validates every submitted field of one job under review. */
export const adminJobDetailSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  requirements: z.array(z.string()),
  salaryTerms: z.string(),
  location: z.string(),
  jobType: z.string(),
  category: z.string(),
  closingDate: z.string(),
  moderationStatus: z.string(),
  moderationNote: z.string().nullable(),
  employer: z.object({
    id: z.string(),
    name: z.string(),
    verificationStatus: z.string(),
  }),
  accommodation: adminAccommodationSchema.nullable(),
  skills: z.array(z.string()),
});

/** Validates the result of a job moderation decision. */
export const jobDecisionSchema = z.object({
  id: z.string(),
  status: z.string(),
  moderationNote: z.string().nullable(),
});

/** Validates the item named by a report. */
export const adminReportItemSchema = z.object({
  kind: z.enum(["review", "listing"]),
  id: z.string(),
  title: z.string(),
  ownerId: z.string(),
});

/** Validates one report in a moderation queue. */
export const adminReportSchema = z.object({
  id: z.string(),
  status: z.string(),
  reason: z.string(),
  details: z.string().nullable(),
  createdAt: z.string(),
  reporterId: z.string().nullable(),
  item: adminReportItemSchema,
  reportCount: z.number(),
});

/** Validates an oldest-waiting marker, or its absence. */
export const oldestWaitingSchema = z.object({ id: z.string(), createdAt: z.string() }).nullable();

/** Validates all dashboard counts. */
export const dashboardCountsSchema = z.object({
  employersByVerificationStatus: z.record(z.string(), z.number()),
  jobsByStatus: z.record(z.string(), z.number()),
  applicationsByStatusThisWeek: z.record(z.string(), z.number()),
  applicationsByStatusTotal: z.record(z.string(), z.number()),
  placementsConfirmedThisMonth: z.number(),
  openReports: z.number(),
  oldestWaiting: z.object({
    verification: oldestWaitingSchema,
    moderation: oldestWaitingSchema,
    reports: z
      .object({
        id: z.string(),
        kind: z.enum(["reviews", "listings"]).optional(),
        createdAt: z.string(),
      })
      .nullable(),
  }),
});

/** Validates one user row in the admin users list. */
export const adminUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  roles: z.array(z.string()),
  activeRole: z.string(),
  disabledAt: z.string().nullable(),
  createdAt: z.string(),
});

/** Validates a write that returns only an ok flag. */
export const okResponseSchema = z.object({ ok: z.boolean() });

/** Validates paged employer rows. */
export const adminEmployerPageSchema = adminPageSchema(adminEmployerSchema);

/** Validates paged job rows. */
export const adminJobPageSchema = adminPageSchema(adminJobSchema);

/** Validates paged report rows. */
export const adminReportPageSchema = adminPageSchema(adminReportSchema);

/** Validates paged user rows. */
export const adminUserPageSchema = adminPageSchema(adminUserSchema);
