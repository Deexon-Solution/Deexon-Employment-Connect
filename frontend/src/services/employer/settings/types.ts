import type { EmployerNotificationChoice, EmployerNotificationPreference } from "@/types";

/** Defines the employer settings calls that screens use in mock or HTTP mode. */
export type EmployerSettingsService = {
  /** Fetches the saved notification preferences for the signed-in employer. */
  getNotificationPreferences: () => Promise<EmployerNotificationPreference[]>;
  /** Saves the on-off choice for every notification event. */
  updateNotificationPreferences: (
    choices: EmployerNotificationChoice[],
  ) => Promise<EmployerNotificationPreference[]>;
};
