import type { ApplicationStatus, ReviewStatus } from "@/types";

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

export type VacancyWorkflowStatus = "DRAFT" | "PENDING_MODERATION" | "CHANGES_REQUESTED" | "APPROVED" | "REJECTED" | "CLOSED";
export type EmployerVerificationWorkflowStatus = "NOT_SUBMITTED" | "PENDING" | "MORE_INFO_NEEDED" | "APPROVED" | "REJECTED" | "SUSPENDED";

export const vacancyTransitions: Record<VacancyWorkflowStatus, VacancyWorkflowStatus[]> = {
  DRAFT: ["PENDING_MODERATION"],
  PENDING_MODERATION: ["APPROVED", "CHANGES_REQUESTED", "REJECTED"],
  CHANGES_REQUESTED: ["PENDING_MODERATION"],
  APPROVED: ["CLOSED"],
  REJECTED: [],
  CLOSED: [],
};

export const employerVerificationTransitions: Record<EmployerVerificationWorkflowStatus, EmployerVerificationWorkflowStatus[]> = {
  NOT_SUBMITTED: ["PENDING"],
  PENDING: ["APPROVED", "MORE_INFO_NEEDED", "REJECTED"],
  MORE_INFO_NEEDED: ["PENDING"],
  APPROVED: ["SUSPENDED"],
  REJECTED: [],
  SUSPENDED: ["APPROVED"],
};

export const reviewTransitions: Record<ReviewStatus, ReviewStatus[]> = {
  VISIBLE: ["REPORTED", "HIDDEN"],
  REPORTED: ["VISIBLE", "HIDDEN", "REMOVED"],
  HIDDEN: ["VISIBLE", "REMOVED"],
  REMOVED: [],
};

export function canTransition(from: ApplicationStatus, to: ApplicationStatus) { return transitions[from].includes(to); }
export function canTransitionVacancy(from: VacancyWorkflowStatus, to: VacancyWorkflowStatus) { return vacancyTransitions[from].includes(to); }
export function canTransitionEmployerVerification(from: EmployerVerificationWorkflowStatus, to: EmployerVerificationWorkflowStatus) { return employerVerificationTransitions[from].includes(to); }
export function canTransitionReview(from: ReviewStatus, to: ReviewStatus) { return reviewTransitions[from].includes(to); }
