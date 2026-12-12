import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { buildPublicEmployer } from "./vacancy.serializers.js";
import { serializePublicVacancy } from "./public-vacancy.serializers.js";
import { closeExpiredVacancies } from "./vacancy-status.js";
import { jobInclude } from "./vacancy.repository.js";

/** Returns a live vacancy by id or slug, plus its employer summary, or 404 when not public. */
export async function getPublicVacancy(identifier: string, viewerId: string | null) {
  await closeExpiredVacancies();
  const job = await prisma.job.findFirst({
    where: { OR: [{ id: identifier }, { slug: identifier }], status: "LIVE" },
    include: jobInclude,
  });
  if (!job) {
    throw new NotFoundError("Vacancy not found.");
  }
  const context = await viewerContext(viewerId, [job.id]);
  return serializePublicVacancy(job, context);
}

/** Returns one employer profile summary by id, or 404 when it does not exist. */
export async function getPublicEmployer(id: string) {
  const employer = await prisma.employer.findUnique({ where: { id } });
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }
  return buildPublicEmployer(employer);
}

/** Returns category names and slugs for public search filters. */
export async function listCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { name: true, slug: true },
  });
  return { items: categories };
}

/** Returns matching skills prefix-first, capped at 20, or the full taxonomy when unfiltered. */
export async function listSkills(query: string, limit: number | undefined) {
  const skills = await prisma.skill.findMany({
    where: query ? { name: { contains: query, mode: "insensitive" } } : undefined,
    orderBy: { name: "asc" },
    ...(query || limit ? { take: limit ?? 10 } : {}),
    select: { name: true },
  });
  return { items: skills.map((skill) => skill.name) };
}

/** Resolves per-viewer flags (saved, applied, own vacancy) for signed-in users. */
async function viewerContext(viewerId: string | null, jobIds: string[]) {
  if (!viewerId) {
    return {};
  }
  const [saved, applied, ownedEmployers] = await Promise.all([
    prisma.savedJob.findMany({ where: { seekerId: viewerId }, select: { jobId: true } }),
    prisma.application.findMany({
      where: { seekerId: viewerId, jobId: { in: jobIds } },
      select: { jobId: true },
    }),
    prisma.employer.findMany({ where: { ownerUserId: viewerId }, select: { id: true } }),
  ]);
  return {
    savedJobIds: new Set(saved.map((row) => row.jobId)),
    appliedJobIds: new Set(applied.map((row) => row.jobId)),
    ownedEmployerIds: new Set(ownedEmployers.map((row) => row.id)),
  };
}
