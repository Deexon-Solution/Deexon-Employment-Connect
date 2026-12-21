import type { ModerationStatus } from "@/types";
import type { ApplicantFilters } from "./applicants/types";

const all = ["employer"] as const;

export const employerKeys = {
  all,
  forUser(userId: string) {
    const scope = [...all, userId] as const;
    const vacancyLists = [...scope, "vacancies"] as const;
    const applicantLists = [...scope, "applicants"] as const;
    return {
      all: scope,
      me: [...scope, "me"] as const,
      dashboard: [...scope, "dashboard"] as const,
      vacancyLists,
      vacancies: (status?: ModerationStatus) => [...vacancyLists, status] as const,
      vacancy: (id: string) => [...scope, "vacancy", id] as const,
      applicantLists,
      applicants: ({ vacancyId, stage }: ApplicantFilters = {}) =>
        [...applicantLists, vacancyId, stage] as const,
      applicant: (id: string) => [...scope, "applicant", id] as const,
      interviews: [...scope, "interviews"] as const,
      offers: [...scope, "offers"] as const,
      placements: [...scope, "placements"] as const,
      reviewablePlacements: [...scope, "reviewable-placements"] as const,
      workerReviews: [...scope, "worker-reviews"] as const,
      notificationPreferences: [...scope, "notification-preferences"] as const,
    };
  },
};
