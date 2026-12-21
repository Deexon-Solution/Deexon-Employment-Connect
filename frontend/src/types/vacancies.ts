import type { Accommodation, DistanceKind, JobType, VacancyStatus } from "@/types/base";

export type Employer = {
  id: string;
  name: string;
  description: string;
  location: string;
  verificationStatus: "VERIFIED" | "PENDING" | "REJECTED";
  averageRating: number;
  reviewCount: number;
  /** A photo or logo the business uploaded; job cards show it when present. */
  logoUrl?: string | null;
};

export type Vacancy = {
  id: string;
  slug: string;
  employerId: string;
  title: string;
  category: string;
  location: string;
  jobType: JobType;
  salaryTerms: string;
  skills: string[];
  postedDate: string;
  closingDate: string;
  status: VacancyStatus;
  accommodation: Accommodation;
  description: string;
  ownVacancy?: boolean;
  saved?: boolean;
  employer?: Employer;
};

export type VacancyFilters = {
  search?: string;
  category?: string;
  location?: string;
  jobType?: JobType;
  skills?: string[];
  accommodationProvided?: boolean;
  accommodationSharing?: "shared" | "private";
  accommodationCost?: "free" | "deducted";
  distance?: DistanceKind;
  maxDistanceKm?: number;
};
