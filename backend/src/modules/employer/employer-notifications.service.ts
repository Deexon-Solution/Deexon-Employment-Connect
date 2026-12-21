import { ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

/** The employer hiring updates that can send a notification; all start enabled. */
export const EMPLOYER_PREFERENCE_DEFAULTS = [
  {
    event: "NEW_APPLICANT",
    label: "New applicants",
    explanation: "When someone applies to one of your jobs.",
  },
  {
    event: "OFFER_ANSWERED",
    label: "Offer answers",
    explanation: "When an applicant accepts or declines your offer.",
  },
  {
    event: "INTERVIEW_REMINDER",
    label: "Interview reminders",
    explanation: "A reminder before a scheduled interview.",
  },
  {
    event: "PLACEMENT_CONFIRMED",
    label: "Placement confirmations",
    explanation: "When an applicant confirms they started work.",
  },
] as const;

export type EmployerPreferenceChoice = { event: string; enabled: boolean };

const employerEvents = EMPLOYER_PREFERENCE_DEFAULTS.map((item) => item.event as string);

/** Creates any missing employer preference rows, enabled, keeping saved choices. */
async function ensureEmployerPreferences(userId: string): Promise<void> {
  await prisma.notificationPreference.createMany({
    data: EMPLOYER_PREFERENCE_DEFAULTS.map((item) => ({ ...item, userId, enabled: true })),
    skipDuplicates: true,
  });
}

/** Returns the employer's full preference list in catalog order, with server-owned labels. */
export async function listEmployerPreferences(userId: string) {
  await ensureEmployerPreferences(userId);
  const rows = await prisma.notificationPreference.findMany({
    where: { userId, event: { in: employerEvents } },
  });
  const enabledByEvent = new Map(rows.map((row) => [row.event, row.enabled]));
  return EMPLOYER_PREFERENCE_DEFAULTS.map((item) => ({
    event: item.event,
    label: item.label,
    enabled: enabledByEvent.get(item.event) ?? true,
    explanation: item.explanation,
  }));
}

/** Rejects unknown or repeated events and requires one choice for every supported event. */
function checkChoices(choices: EmployerPreferenceChoice[]): void {
  const details: Record<string, string[]> = {};
  const seen = new Set<string>();
  choices.forEach((choice, index) => {
    if (!employerEvents.includes(choice.event)) {
      (details[`${index}.event`] ??= []).push("Unknown notification preference.");
    } else if (seen.has(choice.event)) {
      (details[`${index}.event`] ??= []).push("Each preference can be chosen only once.");
    }
    seen.add(choice.event);
  });
  const missing = employerEvents.filter((event) => !seen.has(event));
  if (missing.length > 0) {
    details.body = [`Choose every preference. Missing: ${missing.join(", ")}.`];
  }
  if (Object.keys(details).length > 0) {
    throw new ValidationError("The request is invalid.", details);
  }
}

/** Saves the employer's choices (a repeated save changes nothing) and returns the full list. */
export async function updateEmployerPreferences(
  userId: string,
  choices: EmployerPreferenceChoice[],
) {
  checkChoices(choices);
  await ensureEmployerPreferences(userId);
  await prisma.$transaction(
    choices.map((choice) =>
      prisma.notificationPreference.update({
        where: { userId_event: { userId, event: choice.event } },
        data: { enabled: choice.enabled },
      }),
    ),
  );
  return listEmployerPreferences(userId);
}
