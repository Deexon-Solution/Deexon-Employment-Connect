import type { DistanceKind, JobType, VacancyFilters } from "@/types";

export const JOB_CATEGORIES = ["Technology", "Operations", "Healthcare", "Sales", "Education"];
export const JOB_LOCATIONS = ["Lagos", "Abuja", "Port Harcourt", "Ibadan", "Kano"];
export const JOB_TYPES: JobType[] = ["Full-time", "Part-time", "Contract", "Internship"];

export type JobFilterValues = {
  search: string;
  category: string;
  location: string;
  jobType: string;
  skills: string[];
  accommodationProvided: "" | "yes" | "no";
  accommodationSharing: "" | "shared" | "private";
  accommodationCost: "" | "free" | "deducted";
  distance: "" | DistanceKind;
  maxDistanceKm: string;
};

export type JobFilterChip = {
  key: string;
  label: string;
  clear: Partial<JobFilterValues>;
};

export function emptyJobFilters(): JobFilterValues {
  return {
    search: "",
    category: "",
    location: "",
    jobType: "",
    skills: [],
    accommodationProvided: "",
    accommodationSharing: "",
    accommodationCost: "",
    distance: "",
    maxDistanceKm: "",
  };
}

export function jobFiltersToVacancyFilters(values: JobFilterValues): VacancyFilters {
  const maxDistanceKm = Number(values.maxDistanceKm);
  return {
    search: values.search.trim() || undefined,
    category: values.category || undefined,
    location: values.location || undefined,
    jobType: values.jobType ? (values.jobType as JobType) : undefined,
    skills: values.skills.length ? values.skills : undefined,
    accommodationProvided:
      values.accommodationProvided === "yes"
        ? true
        : values.accommodationProvided === "no"
          ? false
          : undefined,
    accommodationSharing: values.accommodationSharing || undefined,
    accommodationCost: values.accommodationCost || undefined,
    distance: values.distance || undefined,
    maxDistanceKm:
      values.distance === "km" && values.maxDistanceKm && Number.isFinite(maxDistanceKm)
        ? maxDistanceKm
        : undefined,
  };
}
