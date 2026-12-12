import type { PublicVacancyFilters } from "../vacancy/public-vacancy-list.service.js";

/** Parsed search fields shared by the public, saved and match list endpoints. */
export type VacancyListQuery = {
  search?: string;
  category?: string;
  location?: string;
  jobType?: string;
  skills?: string;
  accommodationProvided?: boolean;
  accommodationSharing?: string;
  accommodationCost?: string;
  distance?: string;
  maxDistanceKm?: number;
};

/** Converts validated query fields into the filter shape used by the vacancy queries. */
export function toVacancyFilters(query: VacancyListQuery): PublicVacancyFilters {
  return {
    search: query.search,
    category: query.category,
    location: query.location,
    jobType: query.jobType,
    skills: query.skills
      ?.split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
    accommodationProvided: query.accommodationProvided,
    accommodationSharing: query.accommodationSharing,
    accommodationCost: query.accommodationCost,
    distance: query.distance,
    maxDistanceKm: query.maxDistanceKm,
  };
}
