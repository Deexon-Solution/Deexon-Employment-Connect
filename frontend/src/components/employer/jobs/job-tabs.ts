import type { EmployerVacancy, ModerationStatus } from "@/types";

export type JobTabDefinition = {
  /** Keeps the active tab in the URL query. */
  id: string;
  /** Names the tab in the tablist. */
  label: string;
  /** Narrows the list to one moderation status. */
  status?: ModerationStatus;
};

/** Orders the job status tabs shown above the employer's jobs. */
export const JOB_TABS: JobTabDefinition[] = [
  { id: "all", label: "ALL" },
  { id: "draft", label: "DRAFTS", status: "DRAFT" },
  { id: "pending_review", label: "IN REVIEW", status: "PENDING_REVIEW" },
  { id: "changes_requested", label: "CHANGES REQUESTED", status: "CHANGES_REQUESTED" },
  { id: "live", label: "LIVE", status: "LIVE" },
  { id: "closed", label: "CLOSED", status: "CLOSED" },
];

/** Resolves a URL tab value to a known tab, falling back to all jobs. */
export function parseJobTab(value: string | null) {
  const definition = JOB_TABS.find((tab) => tab.id === value);
  return definition ? definition.id : "all";
}

/** Returns the moderation status for a tab, or undefined for all jobs. */
export function getJobTabStatus(tabId: string) {
  return JOB_TABS.find((tab) => tab.id === tabId)?.status;
}

/** Counts vacancies per tab so every tab label stays accurate. */
export function countByJobTab(vacancies: EmployerVacancy[]) {
  const counts: Record<string, number> = {};
  for (const definition of JOB_TABS) {
    counts[definition.id] = 0;
  }
  for (const vacancy of vacancies) {
    counts.all += 1;
    for (const definition of JOB_TABS) {
      if (definition.status === vacancy.moderationStatus) {
        counts[definition.id] += 1;
      }
    }
  }
  return counts;
}

/** Totals applicants across every pipeline stage for one job. */
export function totalApplicants(vacancy: EmployerVacancy) {
  let total = 0;
  for (const count of Object.values(vacancy.applicantCounts)) {
    total += count;
  }
  return total;
}

/** Tells whether a job can still be edited and submitted again. */
export function canEditVacancy(vacancy: EmployerVacancy) {
  return vacancy.moderationStatus === "DRAFT" || vacancy.moderationStatus === "CHANGES_REQUESTED";
}

/** Names a job for menus and links when a draft has no title yet. */
export function getVacancyTitle(vacancy: EmployerVacancy) {
  return vacancy.title.trim() ? vacancy.title : "Untitled job";
}
