import type { JobWithRelations } from "./vacancy-types.js";
import { readDraftInput } from "./vacancy-types.js";
import { jobStatusToPublic } from "./vacancy-status.js";
import {
  buildAccommodation,
  buildPublicEmployer,
  buildSkills,
  jobTypeToDisplay,
} from "./vacancy.serializers.js";

/** Per-viewer job relationships used to fill the optional seeker flags on public vacancies. */
export type ViewerContext = {
  savedJobIds?: Set<string>;
  appliedJobIds?: Set<string>;
  ownedEmployerIds?: Set<string>;
};

/**
 * Serializes a live job for a public/seeker response. `saved`, `applied` and `ownVacancy` are only
 * present for signed-in viewers so guest responses stay free of account-specific fields.
 */
export function serializePublicVacancy(job: JobWithRelations, viewer: ViewerContext = {}) {
  const draft = readDraftInput(job.draftInput);
  const extras = {
    saved: viewer.savedJobIds?.has(job.id),
    applied: viewer.appliedJobIds?.has(job.id),
    ownVacancy: viewer.ownedEmployerIds?.has(job.employerId),
  };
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
    closingDate: job.closingDate.toISOString(),
    status: jobStatusToPublic(job.status),
    accommodation: buildAccommodation(job),
    description: job.description,
    employer: buildPublicEmployer(job.employer),
    ...(extras.saved !== undefined ? { saved: extras.saved } : {}),
    ...(extras.applied !== undefined ? { applied: extras.applied } : {}),
    ...(extras.ownVacancy !== undefined ? { ownVacancy: extras.ownVacancy } : {}),
  };
}
