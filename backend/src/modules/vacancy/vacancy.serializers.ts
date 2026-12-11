import type { JobType } from "../../generated/prisma/enums.js";
import type {
  AccommodationView,
  EmployerSummary,
  JobWithRelations,
  VacancyDraftInput,
} from "./vacancy-types.js";
import { readDraftInput } from "./vacancy-types.js";
import { jobStatusToModeration, jobStatusToPublic } from "./vacancy-status.js";

const jobTypeDisplay: Record<JobType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

/** Maps a database job type to the display value the frontend expects. */
export function jobTypeToDisplay(jobType: JobType): string {
  return jobTypeDisplay[jobType];
}

const employerDescriptionFallback = "This employer has not added a description yet.";
const employerLocationFallback = "Nigeria";

const sharingFromDb = { SHARED: "shared", PRIVATE: "private" } as const;
const costFromDb = { FREE: "free", DEDUCTED: "deducted" } as const;
const distanceFromDb = { ON_SITE: "on_site", WALKING: "walking", KM: "km" } as const;

const defaultAccommodation: AccommodationView = {
  provided: false,
  sharing: "shared",
  cost: "free",
  distance: "on_site",
  meals: false,
  utilities: false,
  transport: false,
};

function accommodationFromDraft(draft: VacancyDraftInput): AccommodationView {
  const room = draft.accommodation ?? {};
  return {
    provided: room.provided ?? defaultAccommodation.provided,
    sharing: room.sharing ?? defaultAccommodation.sharing,
    cost: room.cost ?? defaultAccommodation.cost,
    distance: room.distance ?? defaultAccommodation.distance,
    meals: room.meals ?? defaultAccommodation.meals,
    utilities: room.utilities ?? defaultAccommodation.utilities,
    transport: room.transport ?? defaultAccommodation.transport,
    ...(room.cost === "deducted" && room.deductionAmount !== undefined
      ? { deductionAmount: room.deductionAmount }
      : {}),
    ...(room.distance === "km" && room.distanceKm !== undefined
      ? { distanceKm: room.distanceKm }
      : {}),
  };
}

/** Builds a complete accommodation object from the persisted row or the saved draft answers. */
export function buildAccommodation(job: JobWithRelations): AccommodationView {
  const room = job.accommodation;
  if (!room) {
    return accommodationFromDraft(readDraftInput(job.draftInput));
  }
  return {
    provided: room.provided,
    sharing: sharingFromDb[room.sharing],
    cost: costFromDb[room.cost],
    distance: distanceFromDb[room.distance],
    meals: room.meals,
    utilities: room.utilities,
    transport: room.transport,
    ...(room.deductionAmount !== null ? { deductionAmount: room.deductionAmount } : {}),
    ...(room.distanceKm !== null ? { distanceKm: room.distanceKm } : {}),
  };
}

/** Returns the persisted job skills, falling back to the saved draft skill names. */
export function buildSkills(job: JobWithRelations): string[] {
  if (job.skills.length > 0) {
    return job.skills.map((entry) => entry.skill.name);
  }
  return readDraftInput(job.draftInput).skills ?? [];
}

/** Returns the persisted requirements split from storage, falling back to the saved draft. */
export function buildRequirements(job: JobWithRelations): string[] {
  if (job.requirements) {
    return job.requirements.split("\n").filter(Boolean);
  }
  return readDraftInput(job.draftInput).requirements ?? [];
}

/** Builds the public employer summary, filling blanks so the response still matches the schema. */
export function buildPublicEmployer(employer: EmployerSummary | null | undefined) {
  if (!employer) {
    return undefined;
  }
  return {
    id: employer.id,
    name: employer.name,
    description: employer.description?.trim() || employerDescriptionFallback,
    location: employer.location?.trim() || employerLocationFallback,
    verificationStatus: publicVerification(employer.verificationStatus),
    averageRating: employer.averageRating,
    reviewCount: employer.reviewCount,
  };
}

function publicVerification(status: string): "VERIFIED" | "PENDING" | "REJECTED" {
  if (status === "VERIFIED") {
    return "VERIFIED";
  }
  if (status === "REJECTED") {
    return "REJECTED";
  }
  return "PENDING";
}

/** Serializes a job for the owning employer, including moderation state and applicant counts. */
export function serializeEmployerVacancy(
  job: JobWithRelations,
  applicantCounts: Record<string, number>,
) {
  const draft = readDraftInput(job.draftInput);
  const hasDraft = job.status === "DRAFT" || job.status === "CHANGES_REQUESTED";
  return {
    id: job.id,
    slug: job.slug,
    employerId: job.employerId,
    title: job.title,
    category: job.category?.name ?? draft.category ?? "",
    location: job.location,
    jobType: jobTypeToDisplay(job.jobType),
    salaryTerms: job.salaryTerms,
    skills: buildSkills(job),
    postedDate: job.postedDate.toISOString(),
    closingDate: draft.closingDate ?? job.closingDate.toISOString(),
    status: jobStatusToPublic(job.status),
    accommodation: buildAccommodation(job),
    description: job.description,
    requirements: buildRequirements(job),
    moderationStatus: jobStatusToModeration(job.status),
    ...(job.moderationNote ? { moderationNote: job.moderationNote } : {}),
    applicantCounts,
    updatedAt: job.updatedAt.toISOString(),
    ...(hasDraft && Object.keys(draft).length > 0 ? { draftInput: draft } : {}),
    employer: buildPublicEmployer(job.employer),
  };
}
