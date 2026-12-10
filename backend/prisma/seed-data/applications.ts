import {
  ApplicationStatus,
  InterviewMode,
  InterviewStatus,
  OfferStatus,
} from "../../src/generated/prisma/enums.js";
import { atTime, daysFromNow } from "./helpers.js";
import { jobs } from "./jobs.js";

const DAY_MS = 86_400_000;

const paths: Record<ApplicationStatus, ApplicationStatus[]> = {
  SUBMITTED: [ApplicationStatus.SUBMITTED],
  UNDER_REVIEW: [ApplicationStatus.SUBMITTED, ApplicationStatus.UNDER_REVIEW],
  SHORTLISTED: [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.SHORTLISTED,
  ],
  INTERVIEW_SCHEDULED: [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.SHORTLISTED,
    ApplicationStatus.INTERVIEW_SCHEDULED,
  ],
  INTERVIEW_COMPLETED: [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.SHORTLISTED,
    ApplicationStatus.INTERVIEW_SCHEDULED,
    ApplicationStatus.INTERVIEW_COMPLETED,
  ],
  OFFER: [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.SHORTLISTED,
    ApplicationStatus.INTERVIEW_SCHEDULED,
    ApplicationStatus.INTERVIEW_COMPLETED,
    ApplicationStatus.OFFER,
  ],
  PLACEMENT: [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.SHORTLISTED,
    ApplicationStatus.INTERVIEW_SCHEDULED,
    ApplicationStatus.INTERVIEW_COMPLETED,
    ApplicationStatus.OFFER,
    ApplicationStatus.PLACEMENT,
  ],
  WITHDRAWN: [ApplicationStatus.SUBMITTED, ApplicationStatus.WITHDRAWN],
  REJECTED: [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.REJECTED,
  ],
  OFFER_DECLINED: [
    ApplicationStatus.SUBMITTED,
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.SHORTLISTED,
    ApplicationStatus.INTERVIEW_SCHEDULED,
    ApplicationStatus.INTERVIEW_COMPLETED,
    ApplicationStatus.OFFER,
    ApplicationStatus.OFFER_DECLINED,
  ],
};

const statuses: ApplicationStatus[] = [
  ApplicationStatus.SUBMITTED,
  ApplicationStatus.UNDER_REVIEW,
  ApplicationStatus.SHORTLISTED,
  ApplicationStatus.INTERVIEW_SCHEDULED,
  ApplicationStatus.INTERVIEW_COMPLETED,
  ApplicationStatus.OFFER,
  ApplicationStatus.PLACEMENT,
  ApplicationStatus.REJECTED,
];

type SeedApplication = {
  id: string;
  jobId: string;
  status: ApplicationStatus;
  appliedAt: Date;
  events: Array<{
    fromStatus: ApplicationStatus | null;
    toStatus: ApplicationStatus;
    createdAt: Date;
  }>;
};

function buildApplication(index: number, status: ApplicationStatus): SeedApplication {
  const appliedAt = daysFromNow(-(1 + index * 2));
  const path = paths[status];
  const events = path.map((toStatus, step) => ({
    fromStatus: step === 0 ? null : (path[step - 1] ?? null),
    toStatus,
    createdAt: new Date(appliedAt.getTime() + step * DAY_MS),
  }));
  return {
    id: `app-${index + 1}`,
    jobId: `vac-${index + 1}`,
    status,
    appliedAt,
    events,
  };
}

const seeded = statuses.map((status, index) => buildApplication(index, status));

const ninthAppliedAt = daysFromNow(-20);
const ninthPath = paths[ApplicationStatus.PLACEMENT];
const ninth = {
  id: "app-9",
  jobId: "vac-9",
  status: ApplicationStatus.PLACEMENT,
  appliedAt: ninthAppliedAt,
  events: ninthPath.map((toStatus, step) => ({
    fromStatus: step === 0 ? null : (ninthPath[step - 1] ?? null),
    toStatus,
    createdAt: new Date(ninthAppliedAt.getTime() + step * DAY_MS),
  })),
};

export const applications = [...seeded, ninth].map((application) => ({
  id: application.id,
  jobId: application.jobId,
  seekerId: "usr-seeker",
  status: application.status,
  cvDocumentId: "doc-cv",
  createdAt: application.appliedAt,
  updatedAt: application.events[application.events.length - 1]?.createdAt ?? application.appliedAt,
}));

export const applicationEvents = [...seeded, ninth].flatMap((application) =>
  application.events.map((event, step) => ({
    applicationId: application.id,
    fromStatus: event.fromStatus,
    toStatus: event.toStatus,
    actorUserId: step === 0 ? "usr-seeker" : null,
    createdAt: event.createdAt,
  })),
);

export const interviews = [
  {
    applicationId: "app-4",
    scheduledAt: atTime(daysFromNow(3), 10),
    mode: InterviewMode.VIDEO,
    notes: "Bring examples of recent work.",
    status: InterviewStatus.SCHEDULED,
  },
  {
    applicationId: "app-5",
    scheduledAt: atTime(daysFromNow(-2), 10),
    mode: InterviewMode.VIDEO,
    notes: "Bring examples of recent work.",
    status: InterviewStatus.COMPLETED,
  },
];

export const offers = [
  {
    id: "offer-1",
    applicationId: "app-6",
    role: jobs[5]?.title ?? "Data Entry Officer",
    salaryTerms: "₦250,000 monthly agreed terms",
    startDate: daysFromNow(21),
    accommodationTermsText: "Shared accommodation provided free on site.",
    status: OfferStatus.WAITING,
  },
  {
    id: "offer-app7",
    applicationId: "app-7",
    role: jobs[6]?.title ?? "Kitchen Supervisor",
    salaryTerms: "₦250,000 monthly agreed terms",
    startDate: daysFromNow(7),
    accommodationTermsText: "Shared accommodation provided free on site.",
    status: OfferStatus.ACCEPTED,
    respondedAt: daysFromNow(-3),
  },
  {
    id: "offer-2",
    applicationId: "app-9",
    role: "Graphic Designer",
    salaryTerms: "₦300,000 monthly agreed terms",
    startDate: daysFromNow(-6),
    accommodationTermsText: "Shared accommodation provided free on site.",
    status: OfferStatus.ACCEPTED,
    respondedAt: daysFromNow(-9),
  },
];

const confirmedAt = daysFromNow(-3);
const secondConfirmedAt = daysFromNow(-6);

export const placements = [
  {
    id: "placement-1",
    offerId: "offer-app7",
    employerConfirmedAt: confirmedAt,
    seekerConfirmedAt: confirmedAt,
    confirmedAt,
  },
  {
    id: "placement-2",
    offerId: "offer-2",
    employerConfirmedAt: secondConfirmedAt,
    seekerConfirmedAt: secondConfirmedAt,
    confirmedAt: secondConfirmedAt,
  },
];
