import type { Prisma } from "../../generated/prisma/client.js";
import type {
  AccommodationCost,
  AccommodationDistance,
  AccommodationSharing,
  JobType,
} from "../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";
import { employerSummarySelect } from "./vacancy-types.js";
import type { AccommodationView } from "./vacancy-types.js";

const jobTypeByDisplay: Record<string, JobType> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Contract: "CONTRACT",
  Internship: "INTERNSHIP",
};

const displayByJobType: Record<JobType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

const sharingToDb: Record<string, AccommodationSharing> = {
  shared: "SHARED",
  private: "PRIVATE",
};
const costToDb: Record<string, AccommodationCost> = { free: "FREE", deducted: "DEDUCTED" };
const distanceToDb: Record<string, AccommodationDistance> = {
  on_site: "ON_SITE",
  walking: "WALKING",
  km: "KM",
};

/** Relations loaded for an employer-facing vacancy. */
export const jobInclude = {
  category: true,
  accommodation: true,
  skills: { include: { skill: true } },
  employer: { select: employerSummarySelect },
} satisfies Prisma.JobInclude;

/** Converts a display job type such as `Full-time` to its database enum, defaulting to full time. */
export function toJobType(value: string | undefined): JobType {
  return jobTypeByDisplay[value ?? ""] ?? "FULL_TIME";
}

/** Converts a database job type to the display value used by the API. */
export function fromJobType(value: JobType): string {
  return displayByJobType[value];
}

/** Converts a serialized accommodation into the database enum columns. */
export function toAccommodationRow(room: AccommodationView) {
  return {
    provided: room.provided,
    sharing: sharingToDb[room.sharing] ?? "SHARED",
    cost: costToDb[room.cost] ?? "FREE",
    distance: distanceToDb[room.distance] ?? "ON_SITE",
    deductionAmount: room.cost === "deducted" ? (room.deductionAmount ?? null) : null,
    distanceKm: room.distance === "km" ? (room.distanceKm ?? null) : null,
    meals: room.provided ? room.meals : false,
    utilities: room.provided ? room.utilities : false,
    transport: room.provided ? room.transport : false,
  };
}

/** Converts a title into a URL-safe slug body. */
export function slugifyTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
  return slug || "vacancy";
}

/**
 * Builds a unique, readable job slug from the title, appending a counter on collisions.
 * @param excludeId - the current job id to ignore while checking uniqueness.
 */
export async function uniqueJobSlug(title: string, excludeId?: string): Promise<string> {
  const base = slugifyTitle(title);
  let slug = base;
  let counter = 1;
  while (true) {
    const existing = await prisma.job.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) {
      return slug;
    }
    slug = `${base}-${counter}`;
    counter += 1;
  }
}

/** Adds a numeric suffix until the taxonomy slug is unused. */
async function uniqueTaxonomySlug(name: string): Promise<string> {
  const base = slugifyTitle(name);
  let slug = base;
  let counter = 1;
  while (await prisma.category.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${base}-${counter}`;
    counter += 1;
  }
  return slug;
}

/** Finds a category by name, creating it when missing so drafts can still be saved. */
export async function resolveCategoryId(name: string | undefined): Promise<string> {
  const label = name?.trim() || "Uncategorized";
  const existing = await prisma.category.findFirst({
    where: { name: { equals: label, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing) {
    return existing.id;
  }
  const created = await prisma.category.create({
    data: { name: label, slug: await uniqueTaxonomySlug(label) },
    select: { id: true },
  });
  return created.id;
}

/** Finds or creates each named skill and returns the resulting skill ids. */
export async function resolveSkillIds(names: string[]): Promise<string[]> {
  const unique = [...new Set(names.map((name) => name.trim()).filter(Boolean))];
  const ids: string[] = [];
  for (const name of unique) {
    const slug = slugifyTitle(name);
    const existing = await prisma.skill.findFirst({
      where: { OR: [{ name: { equals: name, mode: "insensitive" } }, { slug }] },
      select: { id: true },
    });
    if (existing) {
      ids.push(existing.id);
      continue;
    }
    const created = await prisma.skill.create({ data: { name, slug }, select: { id: true } });
    ids.push(created.id);
  }
  return ids;
}
