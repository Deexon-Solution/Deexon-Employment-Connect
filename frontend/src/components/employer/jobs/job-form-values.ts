import type { Accommodation, EmployerVacancy, JobType, VacancyDraftInput } from "@/types";

import { joinJobLocation, splitJobLocation } from "./job-form-location";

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
