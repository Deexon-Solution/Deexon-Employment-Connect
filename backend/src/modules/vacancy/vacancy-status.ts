import type { JobStatus } from "../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import type { ModerationStatus, PipelineStage, PublicStatus } from "./vacancy-types.js";

const moderationByJobStatus: Record<JobStatus, ModerationStatus> = {
  DRAFT: "DRAFT",
  IN_REVIEW: "PENDING_REVIEW",
  CHANGES_REQUESTED: "CHANGES_REQUESTED",
  LIVE: "LIVE",
  CLOSED: "CLOSED",
};

const jobStatusByModeration: Record<ModerationStatus, JobStatus> = {
  DRAFT: "DRAFT",
  PENDING_REVIEW: "IN_REVIEW",
  CHANGES_REQUESTED: "CHANGES_REQUESTED",
  LIVE: "LIVE",
  CLOSED: "CLOSED",
};

const publicByJobStatus: Record<JobStatus, PublicStatus> = {
  DRAFT: "DRAFT",
  IN_REVIEW: "CLOSED",
  CHANGES_REQUESTED: "CLOSED",
  LIVE: "OPEN",
  CLOSED: "CLOSED",
};

const pipelineStageByStatus: Record<string, PipelineStage> = {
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

/** Maps a database job status to the employer-facing moderation status. */
export function jobStatusToModeration(status: JobStatus): ModerationStatus {
  return moderationByJobStatus[status];
}

/** Maps an employer moderation status back to the database job status. */
export function moderationToJobStatus(status: ModerationStatus): JobStatus {
  return jobStatusByModeration[status];
}

/** Maps a job status to the public vacancy status (`OPEN`, `CLOSED`, `DRAFT`). */
export function jobStatusToPublic(status: JobStatus): PublicStatus {
  return publicByJobStatus[status];
}

/** Counts applications per seeker pipeline stage using the same mapping as the frontend. */
export function applicantCountsFor(statuses: string[]): Record<PipelineStage, number> {
  const counts: Record<PipelineStage, number> = {
    NEW: 0,
    SHORTLISTED: 0,
    INTERVIEW: 0,
    OFFER: 0,
    PLACED: 0,
    NOT_SELECTED: 0,
  };
  for (const status of statuses) {
    const stage = pipelineStageByStatus[status];
    if (stage) {
      counts[stage] += 1;
    }
  }
  return counts;
}

/**
 * Marks every live vacancy whose closing date has passed as closed.
 * List and detail endpoints call this first so expired jobs read as closed everywhere.
 */
export async function closeExpiredVacancies(): Promise<void> {
  await prisma.job.updateMany({
    where: { status: "LIVE", closingDate: { lt: new Date() } },
    data: { status: "CLOSED" },
  });
}
