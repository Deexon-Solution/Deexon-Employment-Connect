/** City cover photos shipped with the site, by city name. */
const CITY_PHOTOS: Record<string, string> = {
  lagos: "/images/landing/city-lagos.webp",
  abuja: "/images/landing/city-abuja.webp",
  "port harcourt": "/images/landing/city-port-harcourt.webp",
  kano: "/images/landing/city-kano.webp",
};

/** Used when a business is in a city without its own photo. */
const DEFAULT_COVER = "/images/landing/skyline.webp";

/**
 * Picks a cover photo for a business page: its own uploaded photo when it has one, otherwise a
 * photo of its city, otherwise a Lagos skyline.
 *
 * @example coverPhotoFor({ location: "Abuja" }) // "/images/landing/city-abuja.webp"
 */
export function coverPhotoFor(employer: { location?: string; logoUrl?: string | null }): string {
  if (employer.logoUrl) {
    return employer.logoUrl;
  }
  const city = (employer.location ?? "").trim().toLowerCase();
  return CITY_PHOTOS[city] ?? DEFAULT_COVER;
}
