import type { ApplicationStatus, ReviewStatus } from "@/types/base";
import type { Vacancy } from "@/types/vacancies";

export type StatusHistory = { status: ApplicationStatus; date: string; note?: string };
export type Interview = {
  date: string;
  time: string;
  mode: "VIDEO" | "PHONE" | "IN_PERSON";
  notes: string;
};
export type Offer = {
  id: string;
  role: string;
  salaryTerms: string;
  startDate: string;
  accommodationTerms: string;
};
export type Placement = { id: string; confirmed: boolean; confirmedAt?: string };
export type Application = {
  id: string;
  vacancyId: string;
  seekerId: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  statusHistory: StatusHistory[];
  interview?: Interview;
  offer?: Offer;
  placement?: Placement;
  vacancy?: Vacancy;
};
export type Review = {
  id: string;
  placementId: string;
  reviewerId: string;
  employerId: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
  role?: string;
  /** Sent by the API on the seeker's own reviews so the list can name the business. */
  employerName?: string;
};
export type Notification = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  href?: string;
};
export type NotificationPreference = {
  event: string;
  label: string;
  enabled: boolean;
  locked?: boolean;
  explanation?: string;
};
