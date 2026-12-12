import type { JobStatus } from "../../generated/prisma/enums.js";
import { InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { recordAdminAction, sendAdminNotification } from "./admin-audit.service.js";

export type JobDecisionOutput = {
  id: string;
  status: JobStatus;
  moderationNote: string | null;
};

function jobNotification(
  employer: { email: string | null; id: string; ownerUserId: string },
  title: string,
  message: string,
) {
  return {
    userId: employer.ownerUserId,
    type: "admin_action",
    title,
    message,
    href: "/employer/vacancies",
    emailTo: employer.email ?? undefined,
    emailSubject: title,
  };
}

/** Loads a job or throws 404. */
async function loadJob(jobId: string) {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    select: {
      id: true,
      employerId: true,
      status: true,
      employer: { select: { id: true, email: true, ownerUserId: true } },
    },
  });
  if (!job) {
    throw new NotFoundError("Vacancy not found.");
  }
  return job;
}

/** Requires the job to be under review, otherwise reports a state-transition conflict. */
function requireInReview(job: { status: JobStatus }) {
  if (job.status !== "IN_REVIEW") {
    throw new InvalidStateTransitionError(
      "Only a job under review can be published, changed or rejected.",
      {
        to: ["Submit the job for review first."],
      },
    );
  }
}

/** Requires the job to be live, otherwise reports a state-transition conflict. */
function requireLive(job: { status: JobStatus }) {
  if (job.status !== "LIVE") {
    throw new InvalidStateTransitionError("Only a live job can be taken down.", {
      to: ["The job is not currently live."],
    });
  }
}

async function decideJob(input: {
  jobId: string;
  adminUserId?: string | null;
  action: string;
  data: { status: JobStatus; moderationNote: string | null; postedDate?: Date };
  notification: { title: string; message: string };
}): Promise<JobDecisionOutput> {
  const job = await loadJob(input.jobId);
  const withAudit = Boolean(input.adminUserId);
  const notification = jobNotification(
    job.employer,
    input.notification.title,
    input.notification.message,
  );
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.job.update({
      where: { id: input.jobId },
      data: input.data,
    });
    if (withAudit) {
      await recordAdminAction({
        tx,
        adminUserId: input.adminUserId!,
        action: input.action,
        targetType: "job",
        targetId: input.jobId,
        note: input.data.moderationNote,
        notification,
      });
    }
    return row;
  });
  if (withAudit) {
    await sendAdminNotification(notification);
  }
  return { id: updated.id, status: updated.status, moderationNote: updated.moderationNote };
}

/** Publishes a job under review, setting its published time. */
export async function publishJob(input: {
  adminUserId?: string | null;
  jobId: string;
  note?: string | null;
}): Promise<JobDecisionOutput> {
  const job = await loadJob(input.jobId);
  requireInReview(job);
  return decideJob({
    jobId: input.jobId,
    adminUserId: input.adminUserId,
    action: "publish_job",
    data: { status: "LIVE", moderationNote: null, postedDate: new Date() },
    notification: { title: "Job published", message: "Your job listing is now live." },
  });
}

/** Requests changes to a job under review. */
export async function requestJobChanges(input: {
  adminUserId?: string | null;
  jobId: string;
  note: string;
}): Promise<JobDecisionOutput> {
  const job = await loadJob(input.jobId);
  requireInReview(job);
  return decideJob({
    jobId: input.jobId,
    adminUserId: input.adminUserId,
    action: "request_job_changes",
    data: { status: "CHANGES_REQUESTED", moderationNote: input.note },
    notification: {
      title: "Changes requested",
      message: `Your job listing needs changes: ${input.note}`,
    },
  });
}

/** Rejects a job under review. */
export async function rejectJob(input: {
  adminUserId?: string | null;
  jobId: string;
  note: string;
}): Promise<JobDecisionOutput> {
  const job = await loadJob(input.jobId);
  requireInReview(job);
  return decideJob({
    jobId: input.jobId,
    adminUserId: input.adminUserId,
    action: "reject_job",
    data: { status: "CLOSED", moderationNote: input.note },
    notification: {
      title: "Job rejected",
      message: `Your job listing was rejected: ${input.note}`,
    },
  });
}

/** Takes down a live job. */
export async function takeDownJob(input: {
  adminUserId?: string | null;
  jobId: string;
  note: string;
}): Promise<JobDecisionOutput> {
  const job = await loadJob(input.jobId);
  requireLive(job);
  return decideJob({
    jobId: input.jobId,
    adminUserId: input.adminUserId,
    action: "take_down_job",
    data: { status: "CLOSED", moderationNote: input.note },
    notification: {
      title: "Job taken down",
      message: `Your live job listing has been taken down: ${input.note}`,
    },
  });
}
