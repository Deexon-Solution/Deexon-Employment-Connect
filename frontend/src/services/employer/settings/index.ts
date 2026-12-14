import { USE_MOCKS } from "@/services/config";

import * as http from "./http";
import * as mock from "./mock";
import type { EmployerSettingsService } from "./types";

export type * from "./types";

type UpdatePreferences = EmployerSettingsService["updateNotificationPreferences"];

/** Fetches notification preferences from the demo store or the employer API. */
export const getNotificationPreferences: EmployerSettingsService["getNotificationPreferences"] =
  USE_MOCKS ? mock.getNotificationPreferences : http.getNotificationPreferences;
/** Saves notification preferences in the demo store or through the employer API. */
export const updateNotificationPreferences: UpdatePreferences = USE_MOCKS
  ? mock.updateNotificationPreferences
  : http.updateNotificationPreferences;
