import { lagosMoment } from "../../lib/lagos-time.js";
import type {
  ApplicationStatus,
  InterviewMode,
  InterviewStatus,
} from "../../generated/prisma/enums.js";
import { ConflictError, InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { recordTransition, canTransition } from "../application/application.transitions.js";
import type { InterviewInput } from "./applicants.schemas.js";
import { getInterview } from "./interview-query.service.js";
import { applicationJobInclude } from "../application/application-vacancy.js";

/** Loads an application owned by the employer's vacancies, or 404s. */
async function loadEmployerApplication(userId: string, applicationId: string) {
  const employer = await requireEmployerForUser(userId);
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: applicationJobInclude,
      interview: true,
    },
  });
  if (!application || application.job.employerId !== employer.id) {
    throw new NotFoundError("Applicant not found.");
  }
  return application;
}

/** Schedules an interview, or reschedules a scheduled one, moving the application when needed. */
export async function scheduleInterview(
  userId: string,
  applicationId: string,
  input: InterviewInput,
) {
  const application = await loadEmployerApplication(userId, applicationId);
  const scheduledAt = lagosMoment(input.date, input.time);
  const interviewId = application.interview?.id;
  const isReschedule = Boolean(interviewId);
  if (isReschedule && application.interview!.status !== "SCHEDULED") {
    throw new ConflictError("Only a scheduled interview can be rescheduled.", {
      interview: ["Schedule a new interview first."],
    });
  }
  if (!isReschedule) {
    const fromStatus = application.status as ApplicationStatus;
    if (!canTransition(fromStatus, "INTERVIEW_SCHEDULED")) {
      throw new InvalidStateTransitionError(`An interview can't be scheduled from ${fromStatus}.`, {
        to: ["Schedule from shortlisted or under review."],
      });
    }
    await recordTransition({
      applicationId,
      fromStatus,
      toStatus: "INTERVIEW_SCHEDULED",
      actorUserId: userId,
      notification: {
        userId: application.seekerId,
        title: "Interview scheduled",
        message: "An interview has been scheduled for your application.",
        href: `/seeker/applications/${applicationId}`,
        emailTo: application.seekerId,
        emailSubject: "Interview scheduled",
      },
      extraWrites: (tx) =>
        tx.interview.create({
          data: {
            applicationId,
            scheduledAt,
            mode: input.mode as InterviewMode,
            notes: input.notes,
            status: "SCHEDULED" as InterviewStatus,
          },
        }),
    });
  } else {
    await prisma.$transaction(async (tx) => {
      await tx.interview.update({
        where: { id: interviewId! },
        data: { scheduledAt, mode: input.mode as InterviewMode, notes: input.notes },
      });
    });
  }
  return getInterview(userId, applicationId);
}

/** Marks an interview completed, only after one was scheduled. */
export async function markInterviewCompleted(userId: string, applicationId: string) {
  const application = await loadEmployerApplication(userId, applicationId);
  if (!application.interview || application.interview.status !== "SCHEDULED") {
    throw new ConflictError("Only a scheduled interview can be marked completed.", {
      interview: ["Schedule an interview first."],
    });
  }
  const fromStatus = application.status as ApplicationStatus;
  if (!canTransition(fromStatus, "INTERVIEW_COMPLETED")) {
    throw new InvalidStateTransitionError(`An interview can't be completed from ${fromStatus}.`, {
      to: ["Complete after scheduling."],
    });
  }
  const interviewId = application.interview.id;
  await recordTransition({
    applicationId,
    fromStatus,
    toStatus: "INTERVIEW_COMPLETED",
    actorUserId: userId,
    notification: {
      userId: application.seekerId,
      title: "Interview completed",
      message: "Your interview has been marked as completed.",
      href: `/seeker/applications/${applicationId}`,
      emailTo: application.seekerId,
      emailSubject: "Interview completed",
    },
    extraWrites: (tx) =>
      tx.interview.update({
        where: { id: interviewId },
        data: { status: "COMPLETED" as InterviewStatus },
      }),
  });
  return getInterview(userId, applicationId);
}
