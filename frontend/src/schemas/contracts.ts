import { z } from "zod";
import {
  applicationSchema,
  employerSchema,
  notificationPreferenceSchema,
  notificationSchema,
  offerSchema,
  placementSchema,
  vacancySchema,
} from "./data";
import type { ActiveRole, User } from "@/types";

const roleSchema = z.enum(["seeker", "employer", "admin"]);
const activeRoleSchema = roleSchema satisfies z.ZodType<ActiveRole>;

export const documentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(["CV", "CERTIFICATE"]),
  size: z.number().nonnegative(),
  status: z.enum(["READY", "UPLOADING", "FAILED"]),
  url: z.string().optional(),
});

export const educationEntrySchema = z.object({
  id: z.string().min(1),
  institution: z.string(),
  qualification: z.string(),
  location: z.string(),
  startMonth: z.string(),
  endMonth: z.string(),
  isCurrent: z.boolean(),
  details: z.string(),
  documents: z.array(documentSchema),
});

export const experienceEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string(),
  organisation: z.string(),
  field: z.string(),
  startMonth: z.string(),
  endMonth: z.string(),
  isCurrent: z.boolean(),
  description: z.string(),
  documents: z.array(documentSchema),
});

export const seekerProfileSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  fullName: z.string(),
  phone: z.string(),
  location: z.string(),
  email: z.string().email(),
  needsAccommodation: z.boolean(),
  accommodationSharing: z.enum(["shared_ok", "private_only", "either"]),
  maxDistanceKind: z.enum(["on_site", "walking", "km"]),
  maxDistanceKm: z.number().nonnegative(),
  availableFrom: z.string(),
  education: z.string(),
  experience: z.string(),
  skills: z.array(z.string()),
  preferredCategories: z.array(z.string()),
  documents: z.array(documentSchema),
  educationHistory: z.array(educationEntrySchema).default([]),
  experienceHistory: z.array(experienceEntrySchema).default([]),
  version: z.number().int().nonnegative().optional(),
});

export const userSchema = z.object({
  id: z.string().min(1),
  email: z.string().email(),
  roles: z.array(roleSchema),
  activeRole: activeRoleSchema,
  emailVerified: z.boolean(),
  seekerProfile: seekerProfileSchema.optional(),
  employerProfileId: z.string().optional(),
}) satisfies z.ZodType<User>;

export const sessionResponseSchema = z.object({ user: userSchema.nullable() });
export const signInResponseSchema = z.object({ user: userSchema });
export const okResponseSchema = z.object({ ok: z.literal(true) });
export const tokenResponseSchema = z.object({ ok: z.literal(true), user: userSchema.optional() });
export const savedResponseSchema = z.object({ saved: z.boolean() });
export const savedIdsResponseSchema = z.object({ ids: z.array(z.string()) });
export const skillsResponseSchema = z.object({ items: z.array(z.string()) });
export const unreadCountResponseSchema = z.object({ count: z.number().int().nonnegative() });
export const reportResponseSchema = z.object({
  id: z.string().min(1),
  status: z.literal("RECEIVED"),
});
export const contactResponseSchema = z.object({ ok: z.boolean() });
export const notificationPreferencesResponseSchema = z.object({
  items: z.array(notificationPreferenceSchema),
});

export const vacancyResponseSchema = vacancySchema.extend({
  saved: z.boolean().optional(),
  employer: employerSchema.optional(),
});

export const applicationResponseSchema = applicationSchema.extend({
  vacancy: vacancyResponseSchema.optional(),
});

export const matchResponseSchema = z.object({
  vacancy: vacancyResponseSchema,
  score: z.number(),
  reasons: z.array(z.string()),
});

export const reviewResponseSchema = z.object({
  id: z.string().min(1),
  placementId: z.string().min(1),
  reviewerId: z.string().min(1),
  employerId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10).max(1000),
  status: z.enum(["VISIBLE", "REPORTED", "HIDDEN", "REMOVED"]),
  createdAt: z.string(),
  employerName: z.string().optional(),
});

export const reviewablePlacementSchema = z.object({
  id: z.string().min(1),
  employerId: z.string().min(1),
  employerName: z.string().min(1),
  vacancyTitle: z.string().min(1),
  confirmedAt: z.string().optional(),
});

export const pageInfoSchema = z.object({
  nextCursor: z.string().nullable(),
  hasMore: z.boolean(),
  total: z.number().int().nonnegative().optional(),
});

export const pageSchema = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), pageInfo: pageInfoSchema });

export const vacancyPageSchema = pageSchema(vacancyResponseSchema);
export const applicationPageSchema = pageSchema(applicationResponseSchema);
export const matchPageSchema = pageSchema(matchResponseSchema);
export const notificationListResponseSchema = pageSchema(notificationSchema).extend({
  unreadCount: z.number().int().nonnegative(),
});
export const reviewListResponseSchema = z.object({ items: z.array(reviewResponseSchema) });
export const reviewablePlacementListResponseSchema = z.object({
  items: z.array(reviewablePlacementSchema),
});

export const applicationActionResponseSchema = applicationResponseSchema;
export const offerResponseSchema = offerSchema;
export const placementResponseSchema = placementSchema;
