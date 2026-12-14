import type { Accommodation, Vacancy } from "@/types";

import { joinJobLocation } from "./job-form-location";
import type { JobAccommodationValues, JobFormValues } from "./job-form-values";

/** Projects partial accommodation answers with the schema defaults. */
export function projectJobAccommodation(values: JobAccommodationValues): Accommodation {
  const provided = values.provided ?? false;
  return {
    provided,
    sharing: provided ? (values.sharing ?? "shared") : "shared",
    cost: provided ? (values.cost ?? "free") : "free",
    deductionAmount:
      provided && values.cost === "deducted" && (values.deductionAmount ?? 0) > 0
        ? values.deductionAmount
        : undefined,
    distance: provided ? (values.distance ?? "on_site") : "on_site",
    distanceKm:
      provided && values.distance === "km" && (values.distanceKm ?? 0) > 0
        ? values.distanceKm
        : undefined,
    meals: provided && !!values.meals,
    utilities: provided && !!values.utilities,
    transport: provided && !!values.transport,
  };
}

/** Builds the vacancy the live preview card renders from form values. */
export function buildPreviewVacancy(
  values: JobFormValues,
  employerId: string,
  vacancyId?: string,
): Vacancy {
  const previewId = vacancyId ?? "preview";
  return {
    id: previewId,
    slug: previewId,
    employerId,
    title: values.title.trim() || "Untitled job",
    category: values.category.trim(),
    location: joinJobLocation(values.city, values.area),
    jobType: values.jobType,
    salaryTerms: values.salaryTerms.trim(),
    skills: [...values.skills],
    postedDate: new Date().toISOString(),
    closingDate: values.closingDate,
    status: "OPEN",
    accommodation: projectJobAccommodation(values.accommodation),
    description: values.description.trim(),
  };
}
