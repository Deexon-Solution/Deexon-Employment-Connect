export type Role = "seeker" | "employer" | "admin";
export type ActiveRole = Exclude<Role, "admin"> | "admin";
export type AccountStatus = "pending" | "approved" | "needs_info" | "rejected";
export type AccommodationSharing = "shared_ok" | "private_only" | "either";
export type DistanceKind = "on_site" | "walking" | "km";
export type JobType = "Full-time" | "Part-time" | "Contract" | "Internship";
export type VacancyStatus = "OPEN" | "CLOSED" | "DRAFT";
export type ApplicationStatus = "SUBMITTED" | "UNDER_REVIEW" | "SHORTLISTED" | "INTERVIEW_SCHEDULED" | "INTERVIEW_COMPLETED" | "OFFER" | "PLACEMENT" | "WITHDRAWN" | "REJECTED" | "OFFER_DECLINED";
export type ReviewStatus = "VISIBLE" | "REPORTED" | "HIDDEN" | "REMOVED";

export type User = { id: string; email: string; roles: Role[]; activeRole: ActiveRole; emailVerified: boolean; seekerProfile?: SeekerProfile; employerProfileId?: string };
export type Document = { id: string; name: string; type: "CV" | "CERTIFICATE"; size: number; status: "READY" | "UPLOADING" | "FAILED" };
export type SeekerProfile = {
  id: string; userId: string; fullName: string; phone: string; location: string; email: string;
  needsAccommodation: boolean; accommodationSharing: AccommodationSharing; maxDistanceKind: DistanceKind; maxDistanceKm: number;
  availableFrom: string; education: string; experience: string; skills: string[]; preferredCategories: string[]; documents: Document[];
};
export type Accommodation = { provided: boolean; sharing: "shared" | "private"; cost: "free" | "deducted"; deductionAmount?: number; distance: DistanceKind; distanceKm?: number; meals: boolean; utilities: boolean; transport: boolean };
export type Employer = { id: string; name: string; description: string; location: string; verificationStatus: "VERIFIED" | "PENDING" | "REJECTED"; averageRating: number; reviewCount: number };
export type Vacancy = { id: string; slug: string; employerId: string; title: string; category: string; location: string; jobType: JobType; salaryTerms: string; skills: string[]; postedDate: string; closingDate: string; status: VacancyStatus; accommodation: Accommodation; description: string; ownVacancy?: boolean; saved?: boolean; employer?: Employer };
export type StatusHistory = { status: ApplicationStatus; date: string; note?: string };
export type Interview = { date: string; time: string; mode: "VIDEO" | "PHONE" | "IN_PERSON"; notes: string };
export type Offer = { id: string; role: string; salaryTerms: string; startDate: string; accommodationTerms: string };
export type Placement = { id: string; confirmed: boolean; confirmedAt?: string };
export type Application = { id: string; vacancyId: string; seekerId: string; status: ApplicationStatus; appliedAt: string; updatedAt: string; statusHistory: StatusHistory[]; interview?: Interview; offer?: Offer; placement?: Placement; vacancy?: Vacancy };
export type Review = { id: string; placementId: string; reviewerId: string; employerId: string; rating: number; comment: string; status: ReviewStatus; createdAt: string };
export type Notification = { id: string; title: string; message: string; read: boolean; createdAt: string; href?: string };
export type NotificationPreference = { event: string; label: string; enabled: boolean; locked?: boolean; explanation?: string };
export type VacancyFilters = { search?: string; category?: string; location?: string; jobType?: JobType; skills?: string[]; accommodationProvided?: boolean; accommodationSharing?: "shared" | "private"; accommodationCost?: "free" | "deducted"; distance?: DistanceKind; maxDistanceKm?: number };
