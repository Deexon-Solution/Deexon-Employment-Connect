import type { EmployerSummary, JobWithRelations } from "./vacancy-types.js";
import { readDraftInput } from "./vacancy-types.js";
import { jobStatusToModeration, jobStatusToPublic } from "./vacancy-status.js";

export {
  buildAccommodation,
  buildRequirements,
  buildSkills,
  jobTypeToDisplay,
} from "./vacancy-fields.js";
import {
  buildAccommodation,
  buildRequirements,
  buildSkills,
  jobTypeToDisplay,
} from "./vacancy-fields.js";

const employerDescriptionFallback = "This employer has not added a description yet.";
const employerLocationFallback = "Nigeria";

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

/** Collapses internal verification states into the three public values. */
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
