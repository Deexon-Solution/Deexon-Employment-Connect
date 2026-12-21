import { ApiError } from "@/lib/api";
import { isNotFoundError } from "@/lib/errors";
import type { AdminAccommodation } from "@/types/admin";

/** Returns a readable message for a failed admin request, preferring the API message. */
export function getAdminErrorMessage(error: unknown) {
  if (isNotFoundError(error)) {
    return error.message;
  }
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

/** Formats a status code such as PENDING_REVIEW into readable label text. */
export function formatAdminStatus(status: string) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Lists the accommodation features included in a job submission. */
export function listAccommodationFeatures(accommodation: AdminAccommodation) {
  const features: string[] = [];
  if (accommodation.meals) {
    features.push("Meals");
  }
  if (accommodation.utilities) {
    features.push("Utilities");
  }
  if (accommodation.transport) {
    features.push("Transport");
  }
  return features;
}

/** Returns display lines describing submitted accommodation terms. */
export function listAccommodationLines(accommodation: AdminAccommodation | null) {
  if (!accommodation) {
    return ["No accommodation submitted"];
  }
  const lines = [
    accommodation.provided ? "Provided" : "Not provided",
    `Sharing: ${formatAdminStatus(accommodation.sharing)}`,
    `Cost: ${formatAdminStatus(accommodation.cost)}`,
    `Distance: ${formatAdminStatus(accommodation.distance)}`,
  ];
  if (accommodation.deductionAmount !== undefined) {
    lines.push(`Deduction: NGN ${accommodation.deductionAmount}`);
  }
  if (accommodation.distanceKm !== undefined) {
    lines.push(`Distance: ${accommodation.distanceKm} km`);
  }
  const features = listAccommodationFeatures(accommodation);
  if (features.length > 0) {
    lines.push(`Includes: ${features.join(", ")}`);
  }
  return lines;
}
