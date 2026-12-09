import type { ApplicationStatus } from "@/types";

export const applicationStatusGroups = {
  active: [
    "SUBMITTED",
    "UNDER_REVIEW",
    "SHORTLISTED",
    "INTERVIEW_SCHEDULED",
    "INTERVIEW_COMPLETED",
    "OFFER",
  ],
  interviews: ["INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED"],
  offers: ["OFFER"],
  closed: ["REJECTED", "WITHDRAWN", "OFFER_DECLINED", "PLACEMENT"],
} as const satisfies Record<string, readonly ApplicationStatus[]>;

export type ApplicationStatusGroup = keyof typeof applicationStatusGroups;

export function isApplicationInGroup(status: ApplicationStatus, group: ApplicationStatusGroup) {
  const statuses: readonly ApplicationStatus[] = applicationStatusGroups[group];
  return statuses.includes(status);
}
