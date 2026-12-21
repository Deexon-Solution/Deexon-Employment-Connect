import type { JobAccommodationValues } from "./job-form-values";

type AccommodationFieldErrors = Partial<
  Record<keyof JobAccommodationValues, { message?: string } | undefined>
>;

/** Reads one accommodation error message keyed by its form field. */
export function getAccommodationMessage(
  errorsField: unknown,
  field: keyof JobAccommodationValues,
): string | undefined {
  const roomErrors = errorsField as AccommodationFieldErrors | undefined;
  return roomErrors?.[field]?.message;
}
