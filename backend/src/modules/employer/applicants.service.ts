import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import { ConflictError, InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { recordTransition, canTransition } from "../application/application.transitions.js";
import { serializeApplicant } from "../application/application.serializers.js";
import { stageToStatuses } from "./pipeline.js";
import { type EmployerApplicantQuery, type MoveApplicationInput } from "./applicants.schemas.js";
import { applicationJobInclude } from "../application/application-vacancy.js";
import { educationInclude, educationOrder } from "../education/education.serializer.js";
import { experienceInclude, experienceOrder } from "../experience/experience.serializer.js";

const allowedMoves = ["UNDER_REVIEW", "SHORTLISTED", "REJECTED"] as const;

/** Relations loaded for an applicant, including the seeker profile and documents. */
export function applicantInclude() {
  return {
    job: applicationJobInclude,
    events: true,
    interview: true,
    offer: { include: { placement: true } },
    seeker: {
      include: {
        seekerProfile: {
          include: {
            skills: { include: { skill: true } },
            educationHistory: { include: educationInclude, orderBy: educationOrder },
            experienceHistory: { include: experienceInclude, orderBy: experienceOrder },
          },
        },
        documents: true,
      },
    },
  };
}

/** Resolves the employer profile for a user, throwing 404 when none exists. */
async function employerFor(userId: string) {
  return requireEmployerForUser(userId);
}

/** Lists an employer's applicants across their vacancies, newest first, with cursor pagination. */
export async function listApplicants(userId: string, input: EmployerApplicantQuery) {
  const employer = await employerFor(userId);
  const jobs = await prisma.job.findMany({
    where: { employerId: employer.id },
    select: { id: true },
  });
  const jobIds = jobs.map((job) => job.id);
  const where: { jobId: { in: string[] }; status?: { in: ApplicationStatus[] } } = {
    jobId: { in: jobIds },
  };
  if (input.vacancyId) {
    if (!jobIds.includes(input.vacancyId)) {
      return { items: [], pageInfo: { nextCursor: null, hasMore: false, total: 0 } };
    }
    where.jobId = { in: [input.vacancyId] };
  }
  if (input.stage) {
    where.status = { in: stageToStatuses[input.stage] };
  }
  const applications = await prisma.application.findMany({
    where,
    include: applicantInclude(),
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  const items = applications.map((application) => serializeApplicant(application as never));
  return paginate(items, input.limit, decodeCursor(input.cursor));
}

/** Returns one applicant belonging to one of the employer's vacancies, or 404. */
export async function getApplicant(userId: string, applicationId: string) {
  const employer = await employerFor(userId);
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: applicantInclude(),
  });
  if (!application || application.job.employerId !== employer.id) {
    throw new NotFoundError("Applicant not found.");
  }
  return serializeApplicant(application as never);
}

/** Moves an application to a pipeline stage the transitions allow, storing the note privately. */
export async function moveApplication(
  userId: string,
  applicationId: string,
  input: MoveApplicationInput,
) {
  const employer = await employerFor(userId);
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: applicationJobInclude },
  });
  if (!application || application.job.employerId !== employer.id) {
    throw new NotFoundError("Applicant not found.");
  }
  const fromStatus = application.status as ApplicationStatus;
  if (!allowedMoves.includes(input.to as (typeof allowedMoves)[number])) {
    throw new ConflictError("Only shortlist, interview or reject an application from here.", {
      to: [`Use one of: ${allowedMoves.join(", ")}.`],
    });
  }
  if (!canTransition(fromStatus, input.to)) {
    throw new InvalidStateTransitionError(
      `This application can't move to ${input.to} from ${fromStatus}.`,
      {
        to: ["This status move is not allowed."],
      },
    );
  }
  await recordTransition({
    applicationId,
    fromStatus,
    toStatus: input.to,
    actorUserId: userId,
    note: input.note ?? null,
    notification: {
      userId: application.seekerId,
      title: "Application status updated",
      message: `Your application moved to ${input.to.replaceAll("_", " ").toLowerCase()}.`,
      href: `/seeker/applications/${applicationId}`,
      emailTo: application.seekerId,
      emailSubject: "Application status updated",
    },
  });
  return getApplicant(userId, applicationId);
}
