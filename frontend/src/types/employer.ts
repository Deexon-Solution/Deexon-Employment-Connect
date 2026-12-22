import type { Application, Interview, Offer, Placement } from "@/types/applications";
import type { Accommodation, SeekerProfile } from "@/types/base";
import type { Vacancy } from "@/types/vacancies";

export type EmployerVerificationStatus =
  "NOT_SUBMITTED" | "PENDING" | "CHANGES_REQUESTED" | "VERIFIED" | "REJECTED";

export type EmployerProfile = {
  id: string;
  businessName: string;
  registrationNumber?: string;
  industry: string;
  description: string;
  address: string;
  city: string;
  state: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  website?: string;
  verificationStatus: EmployerVerificationStatus;
  verificationNote?: string;
  documents: EmployerDocument[];
  averageRating: number;
  reviewCount: number;
};

export type EmployerDocument = {
  id: string;
  name: string;
  kind: "CAC_CERTIFICATE" | "ID" | "OTHER";
  size: number;
  uploadedAt: string;
  status: "UPLOADED" | "ACCEPTED" | "REJECTED";
};

export type ModerationStatus = "DRAFT" | "PENDING_REVIEW" | "CHANGES_REQUESTED" | "LIVE" | "CLOSED";

export type PipelineStage =
  "NEW" | "SHORTLISTED" | "INTERVIEW" | "OFFER" | "PLACED" | "NOT_SELECTED";

export type EmployerVacancy = Vacancy & {
  moderationStatus: ModerationStatus;
  moderationNote?: string;
  requirements: string[];
  applicantCounts: Record<PipelineStage, number>;
  updatedAt: string;
  draftInput?: VacancyDraftInput;
};

export type VacancyInput = Pick<
  Vacancy,
  | "title"
  | "category"
  | "description"
  | "location"
  | "jobType"
  | "skills"
  | "salaryTerms"
  | "closingDate"
> & {
  requirements: string[];
  accommodation: Accommodation;
};

export type VacancyDraftInput = Partial<Omit<VacancyInput, "accommodation">> & {
  accommodation?: Partial<Accommodation>;
};

export type Applicant = {
  application: Application;
  seeker: Pick<
    SeekerProfile,
    | "fullName"
    | "location"
    | "skills"
    | "experience"
    | "education"
    | "needsAccommodation"
    | "accommodationSharing"
    | "documents"
    | "educationHistory"
    | "experienceHistory"
  > & { profileId: string };
};

export type WorkerReview = {
  id: string;
  placementId: string;
  seekerProfileId: string;
  rating: number;
  comment: string;
  performance: string;
  status: "VISIBLE" | "REPORTED" | "HIDDEN";
  createdAt: string;
};

export type EmployerDashboard = {
  counts: {
    liveJobs: number;
    inReview: number;
    newApplicants: number;
    interviewsThisWeek: number;
    offersWaiting: number;
    placementsToConfirm: number;
  };
  attention: { kind: string; label: string; href: string }[];
};

export type BusinessSetupInput = Omit<
  EmployerProfile,
  "id" | "verificationStatus" | "verificationNote" | "documents" | "averageRating" | "reviewCount"
>;
export type EmployerDocumentInput = Pick<EmployerDocument, "name" | "kind" | "size">;
export type OfferInput = Omit<Offer, "id">;
export type WorkerReviewInput = Pick<
  WorkerReview,
  "placementId" | "rating" | "comment" | "performance"
>;

export type EmployerInterview = Applicant & { application: Application & { interview: Interview } };
export type EmployerOffer = Applicant & { application: Application & { offer: Offer } };
export type PlacementConfirmations = { employer: boolean; seeker: boolean };
export type EmployerPlacement = Applicant & {
  application: Application & { placement: Placement };
  confirmations: PlacementConfirmations;
};

/** Lists the hiring updates that can send an employer notification. */
export type EmployerNotificationEvent =
  "NEW_APPLICANT" | "OFFER_ANSWERED" | "INTERVIEW_REMINDER" | "PLACEMENT_CONFIRMED";

/** Describes one hiring update an employer can choose to be notified about. */
export type EmployerNotificationPreference = {
  /** Identifies the hiring update that triggers the notification. */
  event: EmployerNotificationEvent;
  /** Names the update in the settings list. */
  label: string;
  /** Shows whether the employer currently receives this update. */
  enabled: boolean;
  /** Explains when the update is sent. */
  explanation?: string;
};

/** Carries the on-off choice used when saving notification preferences. */
export type EmployerNotificationChoice = Pick<EmployerNotificationPreference, "event" | "enabled">;
