import { apiRequest } from "@/lib/api";
import { employerNotificationPreferencesSchema } from "@/schemas/employer";

import { employerPath } from "../http";
import type { EmployerSettingsService } from "./types";

type UpdatePreferences = EmployerSettingsService["updateNotificationPreferences"];

const preferencesPath = employerPath("me", "notification-preferences");

/** Fetches the saved notification preferences from the employer API. */
export const getNotificationPreferences: EmployerSettingsService["getNotificationPreferences"] =
  () => apiRequest(preferencesPath, {}, employerNotificationPreferencesSchema);

/** Saves notification choices through the employer API and returns the stored list. */
export const updateNotificationPreferences: UpdatePreferences = (choices) =>
  apiRequest(
    preferencesPath,
    { method: "PUT", body: JSON.stringify(choices) },
    employerNotificationPreferencesSchema,
  );
