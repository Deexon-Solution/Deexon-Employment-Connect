import type { Job } from "../../generated/prisma/client.js";
import { serializePublicVacancy } from "../vacancy/public-vacancy.serializers.js";
import { jobInclude } from "../vacancy/vacancy.repository.js";
import type { JobWithRelations } from "../vacancy/vacancy-types.js";
import type { VacancySummary } from "./application-serializer.types.js";

/**
 * Loads a job with every relation the public vacancy needs, so application responses can embed
 * the same vacancy shape the job pages use. The whole employer row is loaded because services
 * check ownership on it; only public fields reach the response.
 */
export const applicationJobInclude = {
  include: { ...jobInclude, employer: true },
} as const;

/** A job row as loaded for an application, with or without the full vacancy relations. */
export type ApplicationJob = Job &
  Partial<Pick<JobWithRelations, "category" | "accommodation" | "skills">> & {
    employer?: { id: string; name: string } | null;
  };

/** Tells whether the job row was loaded with `applicationJobInclude`. */
function hasVacancyRelations(job: ApplicationJob): job is ApplicationJob & JobWithRelations {
  return Array.isArray(job.skills) && job.accommodation !== undefined && job.category !== undefined;
}

/** Builds the short vacancy used when only the job row and employer were loaded. */
function summarizeVacancy(job: ApplicationJob): VacancySummary {
  return {
    id: job.id,
    slug: job.slug,
    title: job.title,
    location: job.location,
    employerId: job.employerId,
    employer: job.employer
      ? { id: job.employer.id, name: job.employer.name }
      : { id: "", name: "" },
  };
}

/** Embeds the full public vacancy when its relations are loaded, else the short summary. */
export function vacancyForApplication(job: ApplicationJob) {
  return hasVacancyRelations(job) ? serializePublicVacancy(job) : summarizeVacancy(job);
}
