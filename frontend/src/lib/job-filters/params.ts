import type { JobFilterValues } from "@/lib/job-filters/types";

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

export function jobFiltersToParams(
  values: JobFilterValues,
  extras: { tab?: string; showAll?: boolean } = {},
) {
  const params = new URLSearchParams();
  if (values.search.trim()) {
    params.set("search", values.search.trim());
  }
  if (values.category) {
    params.set("category", values.category);
  }
  if (values.location) {
    params.set("location", values.location);
  }
  if (values.jobType) {
    params.set("jobType", values.jobType);
  }
  if (values.skills.length) {
    params.set("skills", values.skills.join(","));
  }
  if (values.accommodationProvided) {
    params.set("accommodationProvided", values.accommodationProvided);
  }
  if (values.accommodationSharing) {
    params.set("accommodationSharing", values.accommodationSharing);
  }
  if (values.accommodationCost) {
    params.set("accommodationCost", values.accommodationCost);
  }
  if (values.distance) {
    params.set("distance", values.distance);
  }
  if (values.distance === "km" && values.maxDistanceKm) {
    params.set("maxDistanceKm", values.maxDistanceKm);
  }
  if (extras.tab) {
    params.set("tab", extras.tab);
  }
  if (extras.showAll !== undefined) {
    params.set("showAll", extras.showAll ? "1" : "0");
  }
  return params;
}

export function jobsHref(pathname: string, params: URLSearchParams) {
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
