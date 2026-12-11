import type { ApplicationStatus } from "../../generated/prisma/enums.js";

export type PipelineStage =
  "NEW" | "SHORTLISTED" | "INTERVIEW" | "OFFER" | "PLACED" | "NOT_SELECTED";

/** Mirrors `frontend/src/lib/pipeline.ts`: maps each application status to a pipeline stage. */
const stages: Record<ApplicationStatus, PipelineStage> = {
  SUBMITTED: "NEW",
  UNDER_REVIEW: "NEW",
  SHORTLISTED: "SHORTLISTED",
  INTERVIEW_SCHEDULED: "INTERVIEW",
  INTERVIEW_COMPLETED: "INTERVIEW",
  OFFER: "OFFER",
  PLACEMENT: "PLACED",
  REJECTED: "NOT_SELECTED",
  WITHDRAWN: "NOT_SELECTED",
  OFFER_DECLINED: "NOT_SELECTED",
};

/** Maps a pipeline stage to the application statuses that belong to it. */
export const stageToStatuses: Record<PipelineStage, ApplicationStatus[]> = {
  NEW: ["SUBMITTED", "UNDER_REVIEW"],
  SHORTLISTED: ["SHORTLISTED"],
  INTERVIEW: ["INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED"],
  OFFER: ["OFFER"],
  PLACED: ["PLACEMENT"],
  NOT_SELECTED: ["REJECTED", "WITHDRAWN", "OFFER_DECLINED"],
};

/** Returns the pipeline stage for an application status. */
export function stageForStatus(status: ApplicationStatus): PipelineStage {
  return stages[status];
}
