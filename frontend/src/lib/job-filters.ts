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

export function jobFiltersFromParams(params: URLSearchParams): JobFilterValues {
  const provided = params.get("accommodationProvided");
  const sharing = params.get("accommodationSharing");
  const cost = params.get("accommodationCost");
  const distance = params.get("distance");
  return {
    search: params.get("search") ?? "",
    category: params.get("category") ?? "",
    location: params.get("location") ?? "",
    jobType: params.get("jobType") ?? "",
    skills: (params.get("skills") ?? "").split(",").filter(Boolean),
    accommodationProvided: provided === "yes" || provided === "no" ? provided : "",
    accommodationSharing: sharing === "shared" || sharing === "private" ? sharing : "",
    accommodationCost: cost === "free" || cost === "deducted" ? cost : "",
    distance: distance === "on_site" || distance === "walking" || distance === "km" ? distance : "",
    maxDistanceKm: params.get("maxDistanceKm") ?? "",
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
    accommodationProvided: values.accommodationProvided === "yes" ? true : values.accommodationProvided === "no" ? false : undefined,
    accommodationSharing: values.accommodationSharing || undefined,
    accommodationCost: values.accommodationCost || undefined,
    distance: values.distance || undefined,
    maxDistanceKm: values.distance === "km" && values.maxDistanceKm && Number.isFinite(maxDistanceKm) ? maxDistanceKm : undefined,
  };
}

export function jobFilterEntries(values: JobFilterValues): JobFilterChip[] {
  const chips: JobFilterChip[] = [];
  if (values.search.trim()) chips.push({ key: "search", label: `Search: ${values.search.trim()}`, clear: { search: "" } });
  if (values.category) chips.push({ key: "category", label: `Category: ${values.category}`, clear: { category: "" } });
  if (values.location) chips.push({ key: "location", label: `Location: ${values.location}`, clear: { location: "" } });
  if (values.jobType) chips.push({ key: "jobType", label: `Job type: ${values.jobType}`, clear: { jobType: "" } });
  for (const skill of values.skills) chips.push({ key: `skill:${skill}`, label: `Skill: ${skill}`, clear: { skills: values.skills.filter((item) => item !== skill) } });
  if (values.accommodationProvided) chips.push({ key: "accommodationProvided", label: values.accommodationProvided === "yes" ? "Accommodation provided" : "No accommodation", clear: { accommodationProvided: "" } });
  if (values.accommodationSharing) chips.push({ key: "accommodationSharing", label: `Sharing: ${values.accommodationSharing}`, clear: { accommodationSharing: "" } });
  if (values.accommodationCost) chips.push({ key: "accommodationCost", label: `Cost: ${values.accommodationCost}`, clear: { accommodationCost: "" } });
  if (values.distance === "km") chips.push({ key: "distance", label: values.maxDistanceKm ? `Within ${values.maxDistanceKm} km` : "Distance: km", clear: { distance: "", maxDistanceKm: "" } });
  else if (values.distance) chips.push({ key: "distance", label: values.distance === "on_site" ? "On-site" : "Walking distance", clear: { distance: "" } });
  return chips;
}

export function activeFilterCount(values: JobFilterValues) {
  return jobFilterEntries(values).length;
}

export function jobFiltersToParams(values: JobFilterValues, extras: { tab?: string; showAll?: boolean } = {}) {
  const params = new URLSearchParams();
  if (values.search.trim()) params.set("search", values.search.trim());
  if (values.category) params.set("category", values.category);
  if (values.location) params.set("location", values.location);
  if (values.jobType) params.set("jobType", values.jobType);
  if (values.skills.length) params.set("skills", values.skills.join(","));
  if (values.accommodationProvided) params.set("accommodationProvided", values.accommodationProvided);
  if (values.accommodationSharing) params.set("accommodationSharing", values.accommodationSharing);
  if (values.accommodationCost) params.set("accommodationCost", values.accommodationCost);
  if (values.distance) params.set("distance", values.distance);
  if (values.distance === "km" && values.maxDistanceKm) params.set("maxDistanceKm", values.maxDistanceKm);
  if (extras.tab) params.set("tab", extras.tab);
  if (extras.showAll !== undefined) params.set("showAll", extras.showAll ? "1" : "0");
  return params;
}

export function jobsHref(pathname: string, params: URLSearchParams) {
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
