import type { JobFilterChip, JobFilterValues } from "@/lib/job-filters/types";

export function jobFilterEntries(values: JobFilterValues): JobFilterChip[] {
  const chips: JobFilterChip[] = [];
  if (values.search.trim()) {
    chips.push({
      key: "search",
      label: `Search: ${values.search.trim()}`,
      clear: { search: "" },
    });
  }
  if (values.category) {
    chips.push({
      key: "category",
      label: `Category: ${values.category}`,
      clear: { category: "" },
    });
  }
  if (values.location) {
    chips.push({
      key: "location",
      label: `Location: ${values.location}`,
      clear: { location: "" },
    });
  }
  if (values.jobType) {
    chips.push({
      key: "jobType",
      label: `Job type: ${values.jobType}`,
      clear: { jobType: "" },
    });
  }
  for (const skill of values.skills) {
    chips.push({
      key: `skill:${skill}`,
      label: `Skill: ${skill}`,
      clear: { skills: values.skills.filter((item) => item !== skill) },
    });
  }
  if (values.accommodationProvided) {
    chips.push({
      key: "accommodationProvided",
      label: values.accommodationProvided === "yes" ? "Accommodation provided" : "No accommodation",
      clear: { accommodationProvided: "" },
    });
  }
  if (values.accommodationSharing) {
    chips.push({
      key: "accommodationSharing",
      label: `Sharing: ${values.accommodationSharing}`,
      clear: { accommodationSharing: "" },
    });
  }
  if (values.accommodationCost) {
    chips.push({
      key: "accommodationCost",
      label: `Cost: ${values.accommodationCost}`,
      clear: { accommodationCost: "" },
    });
  }
  if (values.distance === "km") {
    chips.push({
      key: "distance",
      label: values.maxDistanceKm ? `Within ${values.maxDistanceKm} km` : "Distance: km",
      clear: { distance: "", maxDistanceKm: "" },
    });
  } else if (values.distance) {
    chips.push({
      key: "distance",
      label: values.distance === "on_site" ? "On-site" : "Walking distance",
      clear: { distance: "" },
    });
  }
  return chips;
}

export function activeFilterCount(values: JobFilterValues) {
  return jobFilterEntries(values).length;
}
