export type Role = "seeker" | "employer" | "admin";
export type ActiveRole = Exclude<Role, "admin"> | "admin";
export type AccountStatus = "pending" | "approved" | "needs_info" | "rejected";
export type AccommodationSharing = "shared_ok" | "private_only" | "either";
export type DistanceKind = "on_site" | "walking" | "km";
export type JobType = "Full-time" | "Part-time" | "Contract" | "Internship";
export type VacancyStatus = "OPEN" | "CLOSED" | "DRAFT";
export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "INTERVIEW_COMPLETED"
  | "OFFER"
  | "PLACEMENT"
  | "WITHDRAWN"
  | "REJECTED"
  | "OFFER_DECLINED";
export type ReviewStatus = "VISIBLE" | "REPORTED" | "HIDDEN" | "REMOVED";

export type User = {
  id: string;
  email: string;
  roles: Role[];
  activeRole: ActiveRole;
  emailVerified: boolean;
  seekerProfile?: SeekerProfile;
  employerProfileId?: string;
  pendingBusinessName?: string;
};

export type Document = {
  id: string;
  name: string;
  type: "CV" | "CERTIFICATE";
  size: number;
  status: "READY" | "UPLOADING" | "FAILED";
  /** Short-lived link to open the file; sent with applicants for the employer. */
  url?: string;
};

/** One school, university or training centre in a seeker's education history. */
export type EducationEntry = {
  id: string;
  institution: string;
  qualification: string;
  location: string;
  /** Month started, as YYYY-MM. */
  startMonth: string;
  /** Month finished, as YYYY-MM; empty while still studying. */
  endMonth: string;
  isCurrent: boolean;
  details: string;
  /** Certificates or transcripts that support this entry. */
  documents: Document[];
};

/** One job, role or skill the seeker has done. Dates are optional for informal work. */
export type ExperienceEntry = {
  id: string;
  /** The role or skill, such as "Bookkeeper". */
  title: string;
  /** Where it was done: an employer, business or place. */
  organisation: string;
  /** The job field it relates to; may be empty. */
  field: string;
  startMonth: string;
  endMonth: string;
  isCurrent: boolean;
  description: string;
  /** Reference letters, work samples and similar files. */
  documents: Document[];
};

export type SeekerProfile = {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  location: string;
  email: string;
  needsAccommodation: boolean;
  accommodationSharing: AccommodationSharing;
  maxDistanceKind: DistanceKind;
  maxDistanceKm: number;
  availableFrom: string;
  education: string;
  experience: string;
  skills: string[];
  preferredCategories: string[];
  documents: Document[];
  educationHistory: EducationEntry[];
  experienceHistory: ExperienceEntry[];
  version?: number;
};

export type Accommodation = {
  provided: boolean;
  sharing: "shared" | "private";
  cost: "free" | "deducted";
  deductionAmount?: number;
  distance: DistanceKind;
  distanceKm?: number;
  meals: boolean;
  utilities: boolean;
  transport: boolean;
};

export type PageInfo = {
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
};

export type Page<T> = {
  items: T[];
  pageInfo: PageInfo;
};
