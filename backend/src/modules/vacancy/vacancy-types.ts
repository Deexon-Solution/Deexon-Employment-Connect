import type { JobAccommodation } from "../../generated/prisma/client.js";
import type { JobStatus, JobType } from "../../generated/prisma/enums.js";

/** Outcome enum exposed to employers; the database stores `IN_REVIEW` rather than `PENDING_REVIEW`. */
export type ModerationStatus = "DRAFT" | "PENDING_REVIEW" | "CHANGES_REQUESTED" | "LIVE" | "CLOSED";

/** Public vacancy status exposed to seekers and guests. */
export type PublicStatus = "OPEN" | "CLOSED" | "DRAFT";

/** The four seeker pipeline stages plus the two terminal outcomes. */
export type PipelineStage =
  "NEW" | "SHORTLISTED" | "INTERVIEW" | "OFFER" | "PLACED" | "NOT_SELECTED";

/** Accommodation exactly as the frontend `Accommodation` type expects it. */
export type AccommodationView = {
  provided: boolean;
  sharing: "shared" | "private";
  cost: "free" | "deducted";
  deductionAmount?: number;
  distance: "on_site" | "walking" | "km";
  distanceKm?: number;
  meals: boolean;
  utilities: boolean;
  transport: boolean;
};

/** Partial accommodation answers kept while a vacancy is still a draft. */
export type DraftAccommodation = Partial<AccommodationView>;

/** Validated request body accepted when creating or editing a draft vacancy. */
export type VacancyDraftBody = {
  title?: string;
  category?: string;
  description?: string;
  location?: string;
  jobType?: "Full-time" | "Part-time" | "Contract" | "Internship";
  requirements?: string[];
  skills?: string[];
  salaryTerms?: string;
  closingDate?: string;
  accommodation?: DraftAccommodation;
};

/** Draft answers preserved between edits of an incomplete vacancy. */
export type VacancyDraftInput = {
  title?: string;
  category?: string;
  description?: string;
  location?: string;
  jobType?: JobType;
  requirements?: string[];
  skills?: string[];
  salaryTerms?: string;
  closingDate?: string;
  accommodation?: DraftAccommodation;
};

/** Employer summary embedded in a vacancy response. */
export type EmployerSummary = {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
  verificationStatus: string;
  averageRating: number;
  reviewCount: number;
};

/** Job row with the relations needed to serialize a vacancy response. */
export type JobWithRelations = {
  id: string;
  slug: string;
  employerId: string;
  title: string;
  jobType: JobType;
  location: string;
  description: string;
  requirements: string | null;
  salaryTerms: string;
  postedDate: Date;
  closingDate: Date;
  status: JobStatus;
  moderationNote: string | null;
  draftInput: unknown;
  updatedAt: Date;
  category: { name: string } | null;
  accommodation: JobAccommodation | null;
  skills: { skill: { name: string } }[];
  employer?: EmployerSummary | null;
};

/** Narrows Prisma's JSON column to the draft shape, tolerating older or missing values. */
export function readDraftInput(input: unknown): VacancyDraftInput {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return {};
  }
  return input as VacancyDraftInput;
}

/** Selects the employer columns safe to expose publicly. */
export const employerSummarySelect = {
  id: true,
  name: true,
  description: true,
  location: true,
  verificationStatus: true,
  averageRating: true,
  reviewCount: true,
} as const;
