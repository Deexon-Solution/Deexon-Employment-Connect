import { NotFoundError } from "../../lib/errors.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "../employer/employer-context.js";
import { serializeEmployerVacancy } from "./vacancy.serializers.js";
import { jobInclude } from "./vacancy.repository.js";
import { applicantCountsFor, closeExpiredVacancies } from "./vacancy-status.js";
import type { ModerationStatus } from "./vacancy-types.js";

/** Counts applicants for one vacancy by their current status. */
async function countsForJob(jobId: string) {
  const applications = await prisma.application.findMany({
    where: { jobId },
    select: { status: true },
  });
  return applicantCountsFor(applications.map((application) => application.status));
}

/** Loads a vacancy owned by the signed-in employer, or 404s. */
async function findOwnedJob(userId: string, id: string) {
  const employer = await requireEmployerForUser(userId);
  const job = await prisma.job.findUnique({ where: { id }, include: jobInclude });
  if (!job || job.employerId !== employer.id) {
    throw new NotFoundError("Vacancy not found.");
  }
  return job;
}

/** Lists an employer's vacancies, newest update first, with an optional moderation filter. */
export async function listMyVacancies(
  userId: string,
  input: { status?: ModerationStatus; limit: number; cursor?: string | null },
) {
  await closeExpiredVacancies();
  const employer = await requireEmployerForUser(userId);

  const jobs = await prisma.job.findMany({
    where: {
      employerId: employer.id,
      ...(input.status
        ? { status: input.status === "PENDING_REVIEW" ? "IN_REVIEW" : input.status }
        : {}),
    },
    include: { ...jobInclude, applications: { select: { status: true } } },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });

  const items = jobs.map((job) =>
    serializeEmployerVacancy(
      job,
      applicantCountsFor(job.applications.map((application) => application.status)),
    ),
  );
  return paginate(items, input.limit, decodeCursor(input.cursor));
}

/** Returns one owned vacancy by id, or 404 when it belongs to another employer. */
export async function getMyVacancy(userId: string, id: string) {
  await closeExpiredVacancies();
  const job = await findOwnedJob(userId, id);
  return serializeEmployerVacancy(job, await countsForJob(job.id));
}
