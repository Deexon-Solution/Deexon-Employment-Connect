import { JOB_LOCATIONS } from "@/lib/job-filters";
import { vacancyInputSchema } from "@/schemas/employer";
import type { Accommodation, EmployerVacancy, JobType, Vacancy, VacancyDraftInput } from "@/types";

export type JobAccommodationValues = {
  /** Answers whether the job includes accommodation. */
  provided?: boolean;
  /** Selects a shared or private room when accommodation is provided. */
  sharing?: Accommodation["sharing"];
  /** Selects free accommodation or a deduction from salary. */
  cost?: Accommodation["cost"];
  /** Holds the monthly deduction amount in naira. */
  deductionAmount?: number;
  /** Selects the distance from the accommodation to work. */
  distance?: Accommodation["distance"];
  /** Holds the distance to work in kilometres. */
  distanceKm?: number;
  /** Says whether meals are included. */
  meals?: boolean;
  /** Says whether utilities are included. */
  utilities?: boolean;
  /** Says whether transport is included. */
  transport?: boolean;
};

export type JobFormValues = {
  /** Names the role being advertised. */
  title: string;
  /** Groups the job under one existing category. */
  category: string;
  /** Selects the job city from the shared location list. */
  city: string;
  /** Adds the neighbourhood or area within the city. */
  area: string;
  /** States the employment type for the role. */
  jobType: JobType;
  /** Holds the closing date as a calendar day value. */
  closingDate: string;
  /** Describes the work in at most 1,500 characters. */
  description: string;
  /** Lists what an applicant must bring or be able to do. */
  requirements: string[];
  /** Tags the job with up to eight shared skills. */
  skills: string[];
  /** States the salary wording exactly as offered. */
  salaryTerms: string;
  /** Collects the required accommodation answers. */
  accommodation: JobAccommodationValues;
};

/** Limits the job description to the length the schema allows. */
export const DESCRIPTION_MAX_LENGTH = 1500;

/** Limits selected skills to the length the schema allows. */
export const SKILLS_MAX_COUNT = 8;

/** Labels the four posting steps in order. */
export const JOB_FORM_STEPS = [
  { label: "Role" },
  { label: "Requirements and pay" },
  { label: "Accommodation" },
  { label: "Review" },
];

/** Creates blank form values for a new job draft. */
export function createEmptyJobValues(): JobFormValues {
  return {
    title: "",
    category: "",
    city: "",
    area: "",
    jobType: "Full-time",
    closingDate: "",
    description: "",
    requirements: [],
    skills: [],
    salaryTerms: "",
    accommodation: {},
  };
}

/** Trims an ISO value to the calendar day a date input accepts. */
function toDateInputValue(value: string) {
  return /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : "";
}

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

/** Prefills the form from a saved draft, or from the job fields. */
export function toJobFormValues(vacancy: EmployerVacancy): JobFormValues {
  const draft = vacancy.draftInput;
  const location = splitJobLocation(draft?.location ?? vacancy.location);
  return {
    title: draft?.title ?? vacancy.title,
    category: draft?.category ?? vacancy.category,
    city: location.city,
    area: location.area,
    jobType: draft?.jobType ?? vacancy.jobType,
    closingDate: toDateInputValue(draft?.closingDate ?? vacancy.closingDate),
    description: draft?.description ?? vacancy.description,
    requirements: [...(draft?.requirements ?? vacancy.requirements)],
    skills: [...(draft?.skills ?? vacancy.skills)],
    salaryTerms: draft?.salaryTerms ?? vacancy.salaryTerms,
    accommodation: { ...vacancy.accommodation, ...(draft?.accommodation ?? {}) },
  };
}

/** Converts form values into the partial input a draft save accepts. */
export function toVacancyDraftInput(values: JobFormValues): VacancyDraftInput {
  return {
    title: values.title.trim(),
    category: values.category.trim(),
    location: joinJobLocation(values.city, values.area),
    jobType: values.jobType,
    closingDate: values.closingDate,
    description: values.description.trim(),
    requirements: values.requirements
      .map((requirement) => requirement.trim())
      .filter((requirement) => requirement.length > 0),
    skills: [...values.skills],
    salaryTerms: values.salaryTerms.trim(),
    accommodation: { ...values.accommodation },
  };
}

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
