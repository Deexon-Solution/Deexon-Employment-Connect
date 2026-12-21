import type { Page } from "@/types/base";
import type { EmployerVerificationStatus } from "@/types/employer";

/** Exports the paged shape re-used by every admin list. */
export type { Page };

/** Represents one employer row in the verification queue. */
export type AdminEmployer = {
  /** Unique employer identifier. */
  id: string;
  /** URL slug for the employer. */
  slug: string;
  /** Business name shown to admins. */
  name: string;
  /** Business location, when supplied. */
  location: string | null;
  /** Named contact person, when supplied. */
  contactPerson: string | null;
  /** Contact phone number, when supplied. */
  phone: string | null;
  /** Contact email address, when supplied. */
  email: string | null;
  /** Current verification state. */
  verificationStatus: EmployerVerificationStatus;
  /** Latest verification note shown to the employer. */
  verificationNote: string | null;
  /** Suspension time, or null when the employer is active. */
  suspendedAt: string | null;
  /** Number of verification documents attached. */
  documentCount: number;
  /** Last update time of the employer. */
  updatedAt: string;
};

/** The business profile fields staff check before verifying an employer. */
export type AdminEmployerBusiness = {
  /** CAC registration number, when supplied. */
  registrationNumber: string | null;
  /** Industry the business works in. */
  industry: string | null;
  /** The business's own description. */
  description: string | null;
  /** Street address. */
  address: string | null;
  /** Nigerian state. */
  state: string | null;
  /** Website address, when supplied. */
  website: string | null;
};

/** Represents one signed verification document in the employer panel. */
export type AdminEmployerDocument = {
  /** Unique document identifier. */
  id: string;
  /** Original file name. */
  name: string;
  /** Document kind such as a certificate or ID. */
  kind: string;
  /** File size in bytes. */
  size: number;
  /** Review state of the document. */
  status: string;
  /** Reason given when the document was rejected, when any. */
  rejectionReason: string | null;
  /** Upload time of the document. */
  uploadedAt: string;
  /** Signed short-lived view link, relative or absolute. */
  url: string;
  /** Expiry time of the signed link. */
  urlExpiresAt: string;
};

/** Represents one entry in an employer's admin decision history. */
export type AdminEmployerHistory = {
  /** Unique history identifier. */
  id: string;
  /** Admin action taken. */
  action: string;
  /** Note recorded with the action, when any. */
  note: string | null;
  /** Time the action was taken. */
  createdAt: string;
};

/** Represents the detail payload opened for one employer. */
export type AdminEmployerDetail = {
  /** Employer summary fields. */
  employer: AdminEmployer;
  /** Business profile fields staff check before verifying. */
  business: AdminEmployerBusiness;
  /** Verification documents with signed links. */
  documents: AdminEmployerDocument[];
  /** Past admin decisions for this employer. */
  history: AdminEmployerHistory[];
};

/** Represents the result of an employer verification decision. */
export type EmployerDecision = {
  /** Employer identifier. */
  id: string;
  /** Verification state after the decision. */
  verificationStatus: EmployerVerificationStatus;
  /** Note now shown to the employer, when any. */
  verificationNote: string | null;
};

/** Represents the result of suspending or reinstating an employer. */
export type SuspensionDecision = {
  /** Employer identifier. */
  id: string;
  /** Verification state, unchanged by suspension. */
  verificationStatus: EmployerVerificationStatus;
  /** Suspension time, or null when active again. */
  suspendedAt: string | null;
  /** Suspension note, or null when active again. */
  suspensionNote: string | null;
};

/** Represents one document marked rejected during a changes request. */
export type DocumentRejection = {
  /** Document identifier to reject. */
  documentId: string;
  /** Reason shown to the employer for this document. */
  reason: string;
};

/** Represents one job row in the moderation queue. */
export type AdminJob = {
  /** Unique job identifier. */
  id: string;
  /** URL slug for the job. */
  slug: string;
  /** Job title. */
  title: string;
  /** Job location. */
  location: string;
  /** Public or internal job status. */
  status: string;
  /** Moderation status of the job. */
  moderationStatus: string;
  /** Latest moderation note, when any. */
  moderationNote: string | null;
  /** Employing business name. */
  employerName: string;
  /** Employer's verification state. */
  employerVerificationStatus: string;
  /** Last update time of the job. */
  updatedAt: string;
};

/** Represents accommodation terms submitted with a job. */
export type AdminAccommodation = {
  /** Whether accommodation is provided. */
  provided: boolean;
  /** Sharing arrangement. */
  sharing: string;
  /** Cost arrangement. */
  cost: string;
  /** Distance arrangement. */
  distance: string;
  /** Whether meals are included. */
  meals: boolean;
  /** Whether utilities are included. */
  utilities: boolean;
  /** Whether transport is included. */
  transport: boolean;
  /** Deduction amount in naira, when deducted from pay. */
  deductionAmount?: number;
  /** Distance in kilometres when distance is measured that way. */
  distanceKm?: number;
};

/** Represents every submitted field of one job under review. */
export type AdminJobDetail = {
  /** Unique job identifier. */
  id: string;
  /** Job title. */
  title: string;
  /** Full job description. */
  description: string;
  /** Requirement lines. */
  requirements: string[];
  /** Salary terms as submitted. */
  salaryTerms: string;
  /** Job location. */
  location: string;
  /** Job type as submitted. */
  jobType: string;
  /** Job category. */
  category: string;
  /** Closing date as submitted. */
  closingDate: string;
  /** Moderation status of the job. */
  moderationStatus: string;
  /** Latest moderation note, when any. */
  moderationNote: string | null;
  /** Employer summary for this job. */
  employer: {
    /** Unique employer identifier. */
    id: string;
    /** Business name. */
    name: string;
    /** Employer verification state. */
    verificationStatus: string;
  };
  /** Accommodation terms, when any were submitted. */
  accommodation: AdminAccommodation | null;
  /** Skills listed on the job. */
  skills: string[];
};

/** Represents the result of a job moderation decision. */
export type JobDecision = {
  /** Job identifier. */
  id: string;
  /** Job status after the decision. */
  status: string;
  /** Moderation note after the decision, when any. */
  moderationNote: string | null;
};

/** Represents the item named by a report. */
export type AdminReportItem = {
  /** Whether the reported item is a review or a listing. */
  kind: "review" | "listing";
  /** Unique identifier of the reported item. */
  id: string;
  /** Short title describing the reported item. */
  title: string;
  /** Owner identifier of the reported item. */
  ownerId: string;
};

/** Represents one report in a moderation queue. */
export type AdminReport = {
  /** Unique report identifier. */
  id: string;
  /** Report status such as OPEN. */
  status: string;
  /** Reason given by the reporter. */
  reason: string;
  /** Reporter details, when supplied. */
  details: string | null;
  /** Time the report was made. */
  createdAt: string;
  /** Reporter user identifier, when known. */
  reporterId: string | null;
  /** Reported review or listing. */
  item: AdminReportItem;
  /** How many times the item has been reported in total. */
  reportCount: number;
};

/** Represents the oldest waiting item in one dashboard queue. */
export type OldestWaiting = {
  /** Unique identifier of the waiting item. */
  id: string;
  /** Time the item started waiting. */
  createdAt: string;
};

/** Represents all counts shown on the admin dashboard. */
export type DashboardCounts = {
  /** Employer counts keyed by verification status. */
  employersByVerificationStatus: Record<string, number>;
  /** Job counts keyed by status. */
  jobsByStatus: Record<string, number>;
  /** Application counts this week keyed by status. */
  applicationsByStatusThisWeek: Record<string, number>;
  /** Application counts in total keyed by status. */
  applicationsByStatusTotal: Record<string, number>;
  /** Placements confirmed this month. */
  placementsConfirmedThisMonth: number;
  /** Open reports across reviews and listings. */
  openReports: number;
  /** Oldest waiting item in each queue. */
  oldestWaiting: {
    /** Oldest employer waiting for verification. */
    verification: OldestWaiting | null;
    /** Oldest job waiting for moderation. */
    moderation: OldestWaiting | null;
    /** Oldest report waiting for review. */
    reports: OldestReport | null;
  };
};

/** The oldest open report and which report list it is in. */
export type OldestReport = OldestWaiting & {
  /** The report list to open: review reports or listing reports. */
  kind?: "reviews" | "listings";
};

/** Represents one user row in the admin users list. */
export type AdminUser = {
  /** Unique user identifier. */
  id: string;
  /** Account email address. */
  email: string;
  /** Roles held by the account. */
  roles: string[];
  /** Currently active role. */
  activeRole: string;
  /** Time the account was disabled, or null when enabled. */
  disabledAt: string | null;
  /** Account creation time. */
  createdAt: string;
};

/** Represents a successful write that returns no further payload. */
export type OkResponse = {
  /** Always true on success. */
  ok: boolean;
};

/** Represents the kind of CSV an admin can export. */
export type ExportKind = "applications" | "placements" | "admin-actions";

/** Represents an optional date range for exports, in YYYY-MM-DD form. */
export type ExportRange = {
  /** Inclusive start date, when bounded. */
  from?: string;
  /** Inclusive end date, when bounded. */
  to?: string;
};

/** Represents cursor pagination options for admin lists. */
export type AdminListOptions = {
  /** Report or employer status filter, when the list supports one. */
  status?: string;
  /** Email search text for the users list. */
  search?: string;
  /** Maximum rows to return. */
  limit?: number;
  /** Opaque cursor from the previous page. */
  cursor?: string;
};
