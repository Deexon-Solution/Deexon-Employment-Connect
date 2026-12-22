import type { EducationInput } from "@/services/seeker/education";

/** Field-keyed problems with an education entry. */
export type EducationErrors = Partial<Record<keyof EducationInput, string>>;

/** Checks an entry the same way the API does, so mistakes show before saving. */
export function checkEducation(values: EducationInput): EducationErrors {
  const errors: EducationErrors = {};
  if (!values.institution.trim()) {
    errors.institution = "Enter the school or institution.";
  }
  if (!values.qualification.trim()) {
    errors.qualification = "Enter the qualification or course.";
  }
  if (!values.location.trim()) {
    errors.location = "Enter where it is.";
  }
  if (!values.startMonth) {
    errors.startMonth = "Choose a month.";
  }
  if (!values.isCurrent && !values.endMonth) {
    errors.endMonth = "Choose when you finished, or tick that you are still studying here.";
  } else if (!values.isCurrent && values.startMonth && values.endMonth < values.startMonth) {
    errors.endMonth = "The finish month cannot be before the start month.";
  }
  return errors;
}

/** Turns API field details into the form's error shape. */
export function errorsFromApi(details: Record<string, string[]> | undefined): EducationErrors {
  const errors: EducationErrors = {};
  for (const [key, messages] of Object.entries(details ?? {})) {
    errors[key as keyof EducationInput] = messages[0];
  }
  return errors;
}
