import { NotFoundError } from "../../lib/errors.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { buildWhere, viewerContext } from "../vacancy/public-vacancy-list.service.js";
import { serializePublicVacancy } from "../vacancy/public-vacancy.serializers.js";
import { jobInclude } from "../vacancy/vacancy.repository.js";
import type { VacancyListQuery } from "./seeker.filters.js";
import { toVacancyFilters } from "./seeker.filters.js";

/** Desired-state save: idempotently records a live vacancy for the seeker. */
export async function saveVacancy(userId: string, vacancyId: string): Promise<{ saved: boolean }> {
  const job = await prisma.job.findUnique({ where: { id: vacancyId }, select: { status: true } });
  if (!job || job.status !== "LIVE") {
    throw new NotFoundError("Vacancy not found.");
  }
  await prisma.savedJob.upsert({
    where: { seekerId_jobId: { seekerId: userId, jobId: vacancyId } },
    create: { seekerId: userId, jobId: vacancyId },
    update: {},
  });
  return { saved: true };
}

/** Desired-state unsave: idempotently removes the vacancy from the seeker's saved list. */
export async function unsaveVacancy(
  userId: string,
  vacancyId: string,
): Promise<{ saved: boolean }> {
  await prisma.savedJob.deleteMany({ where: { seekerId: userId, jobId: vacancyId } });
  return { saved: false };
}

/** Returns the seeker's saved vacancy ids, newest save first. */
export async function listSavedVacancyIds(userId: string): Promise<{ ids: string[] }> {
  const rows = await prisma.savedJob.findMany({
    where: { seekerId: userId },
    orderBy: [{ createdAt: "desc" }, { jobId: "asc" }],
    select: { jobId: true },
  });
  return { ids: rows.map((row) => row.jobId) };
}

/** Lists saved vacancies with the public search filters, newest save first. */
export async function listSavedVacancies(
  userId: string,
  query: VacancyListQuery,
  input: { limit: number; cursor?: string | null },
) {
  const rows = await prisma.savedJob.findMany({
    where: { seekerId: userId, job: buildWhere(toVacancyFilters(query), { liveOnly: false }) },
    include: { job: { include: jobInclude } },
    orderBy: [{ createdAt: "desc" }, { jobId: "asc" }],
  });
  const jobs = rows.map((row) => row.job);
  const context = await viewerContext(
    userId,
    jobs.map((job) => job.id),
  );
  const items = jobs.map((job) => serializePublicVacancy(job, context));
  return paginate(items, input.limit, decodeCursor(input.cursor));
}
