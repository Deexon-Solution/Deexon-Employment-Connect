import type { ApplicationStatus, PipelineStage } from "@/types";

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

export function stageForStatus(status: ApplicationStatus): PipelineStage {
  return stages[status];
}
