import { z } from "zod";

import { publicVacancyQuerySchema } from "../vacancy/vacancy.schemas.js";

/** A `YYYY-MM-DD` date, or an empty string to clear the value. */
const dateOnly = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value), {
    message: "Use a date in YYYY-MM-DD format.",
  });

/** Fields a seeker may change on their own profile. */
export const seekerProfilePatchSchema = z.object({
  version: z.number().int().min(0).optional(),
  fullName: z.string().trim().min(1, "Enter your full name.").max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  location: z.string().trim().max(120).optional(),
  needsAccommodation: z.boolean().optional(),
  accommodationSharing: z.enum(["shared_ok", "private_only", "either"]).optional(),
  maxDistanceKind: z.enum(["on_site", "walking", "km"]).optional(),
  maxDistanceKm: z.number().int().min(0).max(500).optional(),
  availableFrom: dateOnly.optional(),
  education: z.string().trim().max(2000).optional(),
  experience: z.string().trim().max(5000).optional(),
  skills: z.array(z.string().trim().min(1)).max(30).optional(),
  preferredCategories: z.array(z.string().trim().min(1)).max(20).optional(),
});

/** Parsed profile patch body. */
export type SeekerProfilePatch = z.infer<typeof seekerProfilePatchSchema>;

/** Route params for the optional seeker profile id. */
export const seekerProfileParamSchema = z.object({
  id: z.string().min(1, "Provide a profile id."),
});

/** Query for `GET /v1/me/matches`; `showAll` opts into accommodation-mismatched rows. */
export const matchesQuerySchema = publicVacancyQuerySchema.extend({
  showAll: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
});

/** Query for `GET /v1/me/saved-vacancies`, reusing the public search filters. */
export const savedVacanciesQuerySchema = publicVacancyQuerySchema;

/** Route param for a saved-vacancy desired-state change. */
export const savedVacancyParamSchema = z.object({
  vacancyId: z.string().min(1, "Provide a vacancy id."),
});

/** Pagination query for the signed-in user's notifications. */
export const notificationListQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Route param for a single notification. */
export const notificationParamSchema = z.object({
  id: z.string().min(1, "Provide a notification id."),
});

/** Mark-read body; only `true` is accepted so the action stays monotonic. */
export const notificationReadSchema = z.object({
  read: z.literal(true),
});

/** One mutable preference entry in the PATCH body. */
export const notificationPreferencePatchSchema = z.object({
  preferences: z
    .array(
      z.object({
        event: z.string().min(1, "Choose a preference."),
        enabled: z.boolean(),
      }),
    )
    .min(1, "Send at least one preference."),
});
