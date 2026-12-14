import { JOB_LOCATIONS } from "@/lib/job-filters";

/** Splits a stored location into its shared city and free-text area. */
export function splitJobLocation(location: string) {
  const trimmed = location.trim();
  for (const city of JOB_LOCATIONS) {
    if (trimmed === city) {
      return { city, area: "" };
    }
    const suffix = `, ${city}`;
    if (trimmed.endsWith(suffix)) {
      return { city, area: trimmed.slice(0, -suffix.length) };
    }
  }
  return { city: "", area: trimmed };
}

/** Joins the city and area into the location seekers read. */
export function joinJobLocation(city: string, area: string) {
  const trimmedCity = city.trim();
  const trimmedArea = area.trim();
  if (trimmedArea && trimmedCity) {
    return `${trimmedArea}, ${trimmedCity}`;
  }
  return trimmedCity || trimmedArea;
}
