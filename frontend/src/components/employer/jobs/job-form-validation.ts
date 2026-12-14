import type { FieldPath, UseFormReturn } from "react-hook-form";

import { vacancyInputSchema } from "@/schemas/employer";

import { JOB_FORM_STEPS, toVacancyDraftInput } from "./job-form-values";
import type { JobFormValues } from "./job-form-values";

const STEP_ERROR_ROOTS: Record<string, number[]> = {
  title: [0],
  category: [0],
  city: [0],
  area: [0],
  location: [0],
  jobType: [0],
  closingDate: [0],
  description: [0],
  requirements: [1],
  skills: [1],
  salaryTerms: [1],
  accommodation: [2],
};

/** Validates one form step with the full vacancy schema and returns errors. */
export function validateJobStep(stepIndex: number, values: JobFormValues) {
  const errors: Record<string, string> = {};
  if (!values.city.trim()) {
    errors.city = "Choose the job city.";
  }
  const result = vacancyInputSchema.safeParse(toVacancyDraftInput(values));
  if (!result.success) {
    for (const issue of result.error.issues) {
      const root = String(issue.path[0] ?? "");
      let key = issue.path.map((segment) => String(segment)).join(".");
      if (root === "requirements" || root === "skills") {
        key = root;
      }
      if (root === "location") {
        key = "city";
      }
      if (!errors[key]) {
        errors[key] = issue.message;
      }
    }
  }
  if (stepIndex === 3) {
    return errors;
  }
  const stepErrors: Record<string, string> = {};
  for (const [key, message] of Object.entries(errors)) {
    const root = key.split(".")[0];
    const steps = STEP_ERROR_ROOTS[root] ?? [];
    if (steps.includes(stepIndex)) {
      stepErrors[key] = message;
    }
  }
  return stepErrors;
}

/** Applies step errors to the form fields and reports whether any exist. */
export function applyJobFormErrors(
  form: UseFormReturn<JobFormValues>,
  stepErrors: Record<string, string>,
) {
  form.clearErrors();
  const paths = Object.keys(stepErrors);
  for (const path of paths) {
    form.setError(path as FieldPath<JobFormValues>, {
      type: "manual",
      message: stepErrors[path],
    });
  }
  if (paths.length > 0) {
    try {
      form.setFocus(paths[0] as FieldPath<JobFormValues>);
    } catch {
      return true;
    }
  }
  return paths.length > 0;
}

/** Finds the earliest step holding an error after a failed submit. */
export function findFirstErrorStep(errors: Record<string, string>) {
  let firstStep = JOB_FORM_STEPS.length - 1;
  for (const key of Object.keys(errors)) {
    const root = key.split(".")[0];
    const steps = STEP_ERROR_ROOTS[root] ?? [3];
    for (const step of steps) {
      if (step < firstStep) {
        firstStep = step;
      }
    }
  }
  return firstStep;
}
