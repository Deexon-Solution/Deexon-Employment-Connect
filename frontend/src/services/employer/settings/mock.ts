import { z } from "zod";

import { employerNotificationChoiceSchema } from "@/schemas/employer";
import { wait } from "@/services/seeker/helpers";
import type { EmployerNotificationPreference } from "@/types";

import { validate } from "../helpers";
import { requireEmployer } from "../profile/store";
import type { EmployerSettingsService } from "./types";

type UpdatePreferences = EmployerSettingsService["updateNotificationPreferences"];

/** Supplies the notification choices every employer starts with. */
const DEFAULT_PREFERENCES: EmployerNotificationPreference[] = [
  {
    event: "NEW_APPLICANT",
    label: "New applicants",
    enabled: true,
    explanation: "When someone applies to one of your jobs.",
  },
  {
    event: "OFFER_ANSWERED",
    label: "Offer answers",
    enabled: true,
    explanation: "When an applicant accepts or declines your offer.",
  },
  {
    event: "INTERVIEW_REMINDER",
    label: "Interview reminders",
    enabled: true,
    explanation: "A reminder before a scheduled interview.",
  },
  {
    event: "PLACEMENT_CONFIRMED",
    label: "Placement confirmations",
    enabled: true,
    explanation: "When an applicant confirms they started work.",
  },
];

const preferencesByEmployer = new Map<string, EmployerNotificationPreference[]>();

/** Copies the defaults so one employer's toggle never changes another's settings. */
function readPreferences(employerId: string) {
  const saved = preferencesByEmployer.get(employerId);
  if (saved) {
    return saved;
  }
  const defaults = DEFAULT_PREFERENCES.map((preference) => ({ ...preference }));
  preferencesByEmployer.set(employerId, defaults);
  return defaults;
}

/** Fetches the saved notification preferences for the signed-in employer. */
export const getNotificationPreferences: EmployerSettingsService["getNotificationPreferences"] =
  async () => {
    const { id } = requireEmployer();
    return wait(readPreferences(id).map((preference) => ({ ...preference })));
  };

/** Saves every notification toggle and returns the stored preferences. */
export const updateNotificationPreferences: UpdatePreferences = async (choices) => {
  const { id } = requireEmployer();
  const fields = validate(z.array(employerNotificationChoiceSchema), choices);
  const events = new Set(fields.map((choice) => choice.event));
  if (fields.length !== DEFAULT_PREFERENCES.length || events.size !== fields.length) {
    throw new Error("Choose a setting for every notification.");
  }

  const enabledByEvent = new Map(fields.map((choice) => [choice.event, choice.enabled]));
  const next = readPreferences(id).map((preference) => ({
    ...preference,
    enabled: enabledByEvent.get(preference.event) ?? preference.enabled,
  }));
  preferencesByEmployer.set(id, next);
  return wait(next.map((preference) => ({ ...preference })));
};
