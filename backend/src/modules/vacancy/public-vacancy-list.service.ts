import type { Prisma } from "../../generated/prisma/client.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { serializePublicVacancy } from "./public-vacancy.serializers.js";
import { closeExpiredVacancies } from "./vacancy-status.js";
import { jobInclude, toJobType } from "./vacancy.repository.js";

export type PublicVacancyFilters = {
  search?: string;
  category?: string;
  location?: string;
  jobType?: string;
  skills?: string[];
  accommodationProvided?: boolean;
  accommodationSharing?: string;
  accommodationCost?: string;
  distance?: string;
  maxDistanceKm?: number;
};

const sharingToDb = { shared: "SHARED", private: "PRIVATE" } as const;
const costToDb = { free: "FREE", deducted: "DEDUCTED" } as const;
const distanceToDb = { on_site: "ON_SITE", walking: "WALKING", km: "KM" } as const;

/** Builds the Prisma filter list for the public job search from validated query params. */
export function buildWhere(
  filters: PublicVacancyFilters,
  options: { liveOnly?: boolean } = {},
): Prisma.JobWhereInput {
  const and: Prisma.JobWhereInput[] = options.liveOnly === false ? [] : [{ status: "LIVE" }];

  if (filters.search) {
    and.push({
      OR: [
        { title: { contains: filters.search, mode: "insensitive" } },
        { description: { contains: filters.search, mode: "insensitive" } },
        { employer: { name: { contains: filters.search, mode: "insensitive" } } },
      ],
    });
  }
  if (filters.category) {
    and.push({ category: { name: { contains: filters.category, mode: "insensitive" } } });
  }
  if (filters.location) {
    and.push({ location: { contains: filters.location, mode: "insensitive" } });
  }
  if (filters.jobType) {
    and.push({ jobType: toJobType(filters.jobType) });
  }
  if (filters.skills?.length) {
    and.push({
      OR: filters.skills.map((name) => ({
        skills: { some: { skill: { name: { equals: name, mode: "insensitive" } } } },
      })),
    });
  }

  const accommodation: Prisma.JobAccommodationWhereInput = {};
  if (filters.accommodationProvided !== undefined) {
    accommodation.provided = filters.accommodationProvided;
  }
  if (filters.accommodationSharing && filters.accommodationSharing in sharingToDb) {
    accommodation.sharing = sharingToDb[filters.accommodationSharing as keyof typeof sharingToDb];
  }
  if (filters.accommodationCost && filters.accommodationCost in costToDb) {
    accommodation.cost = costToDb[filters.accommodationCost as keyof typeof costToDb];
  }
  if (filters.distance && filters.distance in distanceToDb) {
    accommodation.distance = distanceToDb[filters.distance as keyof typeof distanceToDb];
  }
  if (filters.maxDistanceKm !== undefined) {
    accommodation.distanceKm = { lte: filters.maxDistanceKm };
  }
  if (Object.keys(accommodation).length > 0) {
    if (accommodation.provided === false) {
      and.push({
        OR: [{ accommodation: { is: accommodation } }, { accommodation: { is: null } }],
      });
    } else {
      and.push({ accommodation: { is: accommodation } });
    }
  }

  return { AND: and };
}

/** Resolves per-viewer flags (saved, applied, own vacancy) for signed-in users. */
export async function viewerContext(viewerId: string | null, jobIds: string[]) {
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

/** Lists live vacancies with search and accommodation filters, newest first. */
export async function listPublicVacancies(
  filters: PublicVacancyFilters,
  input: { limit: number; cursor?: string | null; viewerId: string | null },
) {
  await closeExpiredVacancies();
  const jobs = await prisma.job.findMany({
    where: buildWhere(filters),
    include: jobInclude,
    orderBy: [{ postedDate: "desc" }, { id: "asc" }],
  });
  const context = await viewerContext(
    input.viewerId,
    jobs.map((job) => job.id),
  );
  const items = jobs.map((job) => serializePublicVacancy(job, context));
  return paginate(items, input.limit, decodeCursor(input.cursor));
}
