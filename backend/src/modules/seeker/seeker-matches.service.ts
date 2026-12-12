import type { Prisma } from "../../generated/prisma/client.js";
import { NotFoundError } from "../../lib/errors.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { buildWhere, viewerContext } from "../vacancy/public-vacancy-list.service.js";
import { serializePublicVacancy } from "../vacancy/public-vacancy.serializers.js";
import { jobInclude } from "../vacancy/vacancy.repository.js";
import type { JobWithRelations } from "../vacancy/vacancy-types.js";
import type { VacancyListQuery } from "./seeker.filters.js";
import { toVacancyFilters } from "./seeker.filters.js";

type MatchProfile = {
  location: string | null;
  needsAccommodation: boolean;
  preferredCategories: string[];
  skills: { skill: { name: string } }[];
};

type ScoredJob = { job: JobWithRelations; score: number; reasons: string[] };

/** Scores one vacancy with the mock weights (category 4, location 3, each skill, home 2). */
function scoreJob(profile: MatchProfile, job: JobWithRelations): ScoredJob {
  const viewerSkills = profile.skills.map((entry) => entry.skill.name);
  const categoryName = job.category?.name ?? "";
  const sharedSkills = job.skills.filter((entry) => viewerSkills.includes(entry.skill.name));
  const reasons: string[] = [];
  if (profile.preferredCategories.includes(categoryName)) reasons.push("Preferred category");
  if (job.location === (profile.location ?? "")) reasons.push("Near your location");
  if (sharedSkills.length > 0) reasons.push("Matches your skills");
  if (job.accommodation?.provided) reasons.push("Accommodation provided");
  const score =
    (profile.preferredCategories.includes(categoryName) ? 4 : 0) +
    (job.location === (profile.location ?? "") ? 3 : 0) +
    sharedSkills.length +
    (job.accommodation?.provided ? 2 : 0);
  return { job, score, reasons };
}

/** Builds the match query, excluding applied, closed, own and accommodation-mismatched jobs. */
async function buildMatchWhere(
  userId: string,
  profile: MatchProfile,
  query: VacancyListQuery,
  showAll: boolean,
): Promise<Prisma.JobWhereInput> {
  const applied = await prisma.application.findMany({
    where: { seekerId: userId },
    select: { jobId: true },
  });
  const and: Prisma.JobWhereInput[] = [
    buildWhere(toVacancyFilters(query)),
    { id: { notIn: applied.map((row) => row.jobId) } },
    { NOT: { employer: { ownerUserId: userId } } },
  ];
  if (profile.needsAccommodation && !showAll) {
    and.push({ accommodation: { is: { provided: true } } });
  }
  return { AND: and };
}

/** Lists scored vacancy matches for the signed-in seeker, highest score first. */
export async function listMatches(
  userId: string,
  query: VacancyListQuery,
  input: { limit: number; cursor?: string | null; showAll: boolean },
) {
  const profile = await prisma.seekerProfile.findUnique({
    where: { userId },
    include: { skills: { include: { skill: true } } },
  });
  if (!profile) {
    throw new NotFoundError("Seeker profile not found.");
  }
  const jobs = await prisma.job.findMany({
    where: await buildMatchWhere(userId, profile, query, input.showAll),
    include: jobInclude,
    orderBy: [{ postedDate: "desc" }, { id: "asc" }],
  });
  const scored = jobs.map((job) => scoreJob(profile, job)).sort((a, b) => b.score - a.score);
  const page = paginate(scored, input.limit, decodeCursor(input.cursor));
  const context = await viewerContext(
    userId,
    scored.map((item) => item.job.id),
  );
  return {
    items: page.items.map((item) => ({
      vacancy: serializePublicVacancy(item.job, context),
      score: item.score,
      reasons: item.reasons,
    })),
    pageInfo: page.pageInfo,
  };
}
