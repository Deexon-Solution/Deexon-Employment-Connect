import type { ApplicationStatus } from "@/types";

const transitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  SUBMITTED: ["UNDER_REVIEW", "WITHDRAWN", "REJECTED"],
  UNDER_REVIEW: ["SHORTLISTED", "REJECTED", "WITHDRAWN"],
  SHORTLISTED: ["INTERVIEW_SCHEDULED", "REJECTED", "WITHDRAWN"],
  INTERVIEW_SCHEDULED: ["INTERVIEW_COMPLETED", "WITHDRAWN"],
  INTERVIEW_COMPLETED: ["OFFER", "REJECTED"],
  OFFER: ["PLACEMENT", "OFFER_DECLINED"],
  PLACEMENT: ["PLACEMENT"],
  WITHDRAWN: [],
  REJECTED: [],
  OFFER_DECLINED: [],
};

export function canTransition(from: ApplicationStatus, to: ApplicationStatus) {
  return transitions[from].includes(to);
}
