import type { JobFormValues } from "./job-form-values";

/** Fills missing watched fields from the values the form opened with. */
export function mergeWatchedValues(
  initialValues: JobFormValues,
  watchedValues: Partial<JobFormValues> | undefined,
): JobFormValues {
  const values = watchedValues ?? {};
  return {
    title: values.title ?? initialValues.title,
    category: values.category ?? initialValues.category,
    city: values.city ?? initialValues.city,
    area: values.area ?? initialValues.area,
    jobType: values.jobType ?? initialValues.jobType,
    closingDate: values.closingDate ?? initialValues.closingDate,
    description: values.description ?? initialValues.description,
    requirements: values.requirements ?? initialValues.requirements,
    skills: values.skills ?? initialValues.skills,
    salaryTerms: values.salaryTerms ?? initialValues.salaryTerms,
    accommodation: { ...initialValues.accommodation, ...values.accommodation },
  };
}
