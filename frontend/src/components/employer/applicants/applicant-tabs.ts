import { stageForStatus } from "@/lib/pipeline";
import type { Applicant, PipelineStage } from "@/types";

/** Names the all-applicants view or one pipeline stage. */
export type ApplicantTab = "ALL" | PipelineStage;

/** Lists the stage tabs in pipeline order. */
export const APPLICANT_TABS: Array<{ id: ApplicantTab; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "NEW", label: "New" },
  { id: "SHORTLISTED", label: "Shortlisted" },
  { id: "INTERVIEW", label: "Interview" },
  { id: "OFFER", label: "Offer" },
  { id: "PLACED", label: "Placed" },
  { id: "NOT_SELECTED", label: "Not selected" },
];

const tabIds = new Set<string>(APPLICANT_TABS.map((tab) => tab.id));

/** Reads a stage tab from the URL and falls back to the full list. */
export function parseApplicantTab(value: string | null): ApplicantTab {
  return value && tabIds.has(value) ? (value as ApplicantTab) : "ALL";
}

/** Counts applicants once for the all tab and once for each pipeline stage. */
export function countApplicantsByTab(applicants: Applicant[]): Record<ApplicantTab, number> {
  const counts = Object.fromEntries(APPLICANT_TABS.map((tab) => [tab.id, 0])) as Record<
    ApplicantTab,
    number
  >;
  for (const { application } of applicants) {
    counts.ALL += 1;
    counts[stageForStatus(application.status)] += 1;
  }
  return counts;
}

/** Keeps only the applicants that belong to the selected stage tab. */
export function filterApplicantsByTab(applicants: Applicant[], tab: ApplicantTab) {
  if (tab === "ALL") {
    return applicants;
  }
  return applicants.filter(({ application }) => stageForStatus(application.status) === tab);
}

/** Adds the current totals to each tab label. */
export function buildApplicantTabs(counts: Record<ApplicantTab, number>) {
  return APPLICANT_TABS.map((tab) => ({
    id: tab.id,
    label: `${tab.label.toUpperCase()} (${counts[tab.id]})`,
  }));
}
