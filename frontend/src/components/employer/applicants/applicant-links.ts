import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";

/** Builds the applicant board route for one job or for every job. */
export function getApplicantBoardHref(vacancyId?: string) {
  if (!vacancyId) {
    return EMPLOYER_ROUTES.applicants;
  }
  return `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancyId)}/applicants`;
}

/** Links straight to one applicant panel on the right board. */
export function getApplicantPanelHref(applicationId: string, vacancyId?: string) {
  return `${getApplicantBoardHref(vacancyId)}?applicant=${encodeURIComponent(applicationId)}`;
}
