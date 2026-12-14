import type { ApplicationStatus } from "@/types";

/** Lists the employer actions that open a dialog or move the application. */
export type ApplicantActionKind =
  "review" | "shortlist" | "schedule" | "reschedule" | "complete" | "offer";

/** Describes one button in the applicant panel footer. */
export type ApplicantAction = { kind: ApplicantActionKind; label: string };

/** Chooses which actions, if any, the current application status allows. */
export type ApplicantActionPlan = {
  /** Marks the main next step. */
  primary?: ApplicantAction;
  /** Offers the lighter alternative or the previous step. */
  secondary?: ApplicantAction;
  /** Shows the not-selected action when rejection is allowed. */
  canReject?: boolean;
  /** Explains a status that has no employer action. */
  note?: string;
};

const actionPlans: Record<ApplicationStatus, ApplicantActionPlan> = {
  SUBMITTED: {
    primary: { kind: "shortlist", label: "Shortlist" },
    secondary: { kind: "review", label: "Start review" },
    canReject: true,
  },
  UNDER_REVIEW: {
    primary: { kind: "shortlist", label: "Shortlist" },
    canReject: true,
  },
  SHORTLISTED: {
    primary: { kind: "schedule", label: "Schedule interview" },
    canReject: true,
  },
  INTERVIEW_SCHEDULED: {
    primary: { kind: "complete", label: "Mark interview completed" },
    secondary: { kind: "reschedule", label: "Reschedule" },
  },
  INTERVIEW_COMPLETED: {
    primary: { kind: "offer", label: "Make offer" },
    canReject: true,
  },
  OFFER: { note: "Waiting for the applicant to answer the offer." },
  PLACEMENT: { note: "Placement in progress. Confirm it on the placements page." },
  REJECTED: { note: "This applicant was not selected." },
  WITHDRAWN: { note: "The applicant withdrew this application." },
  OFFER_DECLINED: { note: "The applicant declined the offer." },
};

/** Returns the buttons that match the stored application status. */
export function getApplicantActionPlan(status: ApplicationStatus) {
  return actionPlans[status];
}
