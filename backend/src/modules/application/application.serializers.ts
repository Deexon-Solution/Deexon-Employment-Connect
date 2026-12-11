import type {
  Application,
  ApplicationStatus,
  DocumentType,
  Job,
  User,
} from "../../generated/prisma/client.js";
import { createFileToken } from "../../lib/file-token.js";

/** A seeker-facing status history entry; employer private notes are never included. */
export type SeekerStatusHistory = {
  status: ApplicationStatus;
  date: string;
};

/** An employer-facing status history entry; private notes are included. */
export type EmployerStatusHistory = {
  status: ApplicationStatus;
  date: string;
  note?: string;
};

/** The vacancy summary embedded in an application response. */
export type VacancySummary = {
  id: string;
  slug: string;
  title: string;
  location: string;
  employerId: string;
  employer: {
    id: string;
    name: string;
  };
};

export type ApplicationOutput = {
  id: string;
  vacancyId: string;
  seekerId: string;
  status: ApplicationStatus;
  appliedAt: string;
  updatedAt: string;
  statusHistory: (SeekerStatusHistory | EmployerStatusHistory)[];
  interview?: {
    date: string;
    time: string;
    mode: string;
    notes: string;
  };
  offer?: {
    id: string;
    role: string;
    salaryTerms: string;
    startDate: string;
    accommodationTerms: string;
  };
  placement?: {
    id: string;
    confirmed: boolean;
    confirmedAt?: string;
  };
  vacancy?: VacancySummary;
};

export type SeekerDocumentOutput = {
  id: string;
  name: string;
  kind: DocumentType;
  size: number;
  status: string;
  url: string;
};

export type ApplicantOutput = {
  application: ApplicationOutput;
  seeker: {
    profileId: string;
    fullName: string;
    location: string;
    skills: string[];
    experience: string;
    education: string;
    needsAccommodation: boolean;
    accommodationSharing: string;
    documents: SeekerDocumentOutput[];
  };
};

function toDateString(value: Date | null): string {
  return value ? value.toISOString().slice(0, 10) : "";
}

function toTimeString(value: Date | null): string {
  return value ? value.toISOString().slice(11, 16) : "";
}

function summarizeVacancy(
  job: Job & { employer?: { id: string; name: string } | null },
): VacancySummary {
  return {
    id: job.id,
    slug: job.slug,
    title: job.title,
    location: job.location,
    employerId: job.employerId,
    employer: job.employer
      ? { id: job.employer.id, name: job.employer.name }
      : { id: "", name: "" },
  };
}

type EventRow = {
  toStatus: ApplicationStatus;
  createdAt: Date;
  note?: string | null;
};

function historyFromEvents(
  events: EventRow[],
  includeNote = false,
): (SeekerStatusHistory | EmployerStatusHistory)[] {
  return [...events]
    .sort((first, second) => first.createdAt.getTime() - second.createdAt.getTime())
    .map((event) => ({
      status: event.toStatus,
      date: event.createdAt.toISOString(),
      ...(includeNote && event.note ? { note: event.note } : {}),
    }));
}

/** Serializes an application for the seeker, omitting employer private notes. */
export function serializeApplicationForSeeker(
  application: Application & {
    job: Job;
    events: EventRow[];
    interview?: {
      scheduledAt: Date | null;
      mode: string;
      notes: string | null;
    } | null;
    offer?: {
      id: string;
      role: string;
      salaryTerms: string;
      startDate: Date;
      accommodationTermsText: string;
      placement?: {
        id: string;
        employerConfirmedAt: Date | null;
        seekerConfirmedAt: Date | null;
        confirmedAt: Date | null;
      } | null;
    } | null;
  },
): ApplicationOutput {
  return {
    id: application.id,
    vacancyId: application.jobId,
    seekerId: application.seekerId,
    status: application.status,
    appliedAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString(),
    statusHistory: historyFromEvents(application.events),
    interview: application.interview
      ? {
          date: toDateString(application.interview.scheduledAt),
          time: toTimeString(application.interview.scheduledAt),
          mode: application.interview.mode,
          notes: application.interview.notes ?? "",
        }
      : undefined,
    offer: application.offer
      ? {
          id: application.offer.id,
          role: application.offer.role,
          salaryTerms: application.offer.salaryTerms,
          startDate: toDateString(application.offer.startDate),
          accommodationTerms: application.offer.accommodationTermsText,
        }
      : undefined,
    placement: application.offer?.placement
      ? {
          id: application.offer.placement.id,
          confirmed:
            application.offer.placement.employerConfirmedAt !== null &&
            application.offer.placement.seekerConfirmedAt !== null,
          confirmedAt: application.offer.placement.confirmedAt
            ? application.offer.placement.confirmedAt.toISOString()
            : undefined,
        }
      : undefined,
    vacancy: summarizeVacancy(application.job),
  };
}

/** Serializes an application for the employer, including private notes. */
export function serializeApplicationForEmployer(
  application: Application & {
    job: Job;
    events: EventRow[];
    interview?: {
      scheduledAt: Date | null;
      mode: string;
      notes: string | null;
    } | null;
    offer?: {
      id: string;
      role: string;
      salaryTerms: string;
      startDate: Date;
      accommodationTermsText: string;
      placement?: {
        id: string;
        employerConfirmedAt: Date | null;
        seekerConfirmedAt: Date | null;
        confirmedAt: Date | null;
      } | null;
    } | null;
  },
): ApplicationOutput {
  return {
    id: application.id,
    vacancyId: application.jobId,
    seekerId: application.seekerId,
    status: application.status,
    appliedAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString(),
    statusHistory: historyFromEvents(application.events, true),
    interview: application.interview
      ? {
          date: toDateString(application.interview.scheduledAt),
          time: toTimeString(application.interview.scheduledAt),
          mode: application.interview.mode,
          notes: application.interview.notes ?? "",
        }
      : undefined,
    offer: application.offer
      ? {
          id: application.offer.id,
          role: application.offer.role,
          salaryTerms: application.offer.salaryTerms,
          startDate: toDateString(application.offer.startDate),
          accommodationTerms: application.offer.accommodationTermsText,
        }
      : undefined,
    placement: application.offer?.placement
      ? {
          id: application.offer.placement.id,
          confirmed:
            application.offer.placement.employerConfirmedAt !== null &&
            application.offer.placement.seekerConfirmedAt !== null,
          confirmedAt: application.offer.placement.confirmedAt
            ? application.offer.placement.confirmedAt.toISOString()
            : undefined,
        }
      : undefined,
    vacancy: summarizeVacancy(application.job),
  };
}

/** Serializes a seeker's document with a short-lived signed view URL. */
export function serializeSeekerDocument(
  document: { id: string; name: string; type: DocumentType; size: number; status: string },
  ownerUserId: string,
): SeekerDocumentOutput {
  const { token } = createFileToken(document.id, ownerUserId);
  return {
    id: document.id,
    name: document.name,
    kind: document.type,
    size: document.size,
    status: document.status,
    url: `/v1/files/${token}`,
  };
}

/** Serializes one applicant as the employer's Applicant type expects. */
export function serializeApplicant(
  application: Application & {
    job: Job;
    seeker: User & {
      seekerProfile: {
        id: string;
        fullName: string;
        location: string | null;
        experience: string | null;
        education: string | null;
        needsAccommodation: boolean;
        accommodationSharing: string | null;
        skills: { skill: { name: string } }[];
      } | null;
      documents: {
        id: string;
        name: string;
        type: DocumentType;
        size: number;
        status: string;
      }[];
    };
    events: EventRow[];
    interview?: {
      scheduledAt: Date | null;
      mode: string;
      notes: string | null;
    } | null;
    offer?: {
      id: string;
      role: string;
      salaryTerms: string;
      startDate: Date;
      accommodationTermsText: string;
      placement?: {
        id: string;
        employerConfirmedAt: Date | null;
        seekerConfirmedAt: Date | null;
        confirmedAt: Date | null;
      } | null;
    } | null;
  },
): ApplicantOutput {
  const profile = application.seeker.seekerProfile;
  return {
    application: serializeApplicationForEmployer(application),
    seeker: {
      profileId: profile ? profile.id : "",
      fullName: profile ? profile.fullName : "",
      location: profile ? (profile.location ?? "") : "",
      skills: profile ? profile.skills.map((entry) => entry.skill.name) : [],
      experience: profile ? (profile.experience ?? "") : "",
      education: profile ? (profile.education ?? "") : "",
      needsAccommodation: profile ? profile.needsAccommodation : false,
      accommodationSharing: profile ? (profile.accommodationSharing ?? "either") : "either",
      documents: application.seeker.documents
        .filter((document) => document.type !== "OTHER")
        .map((document) => serializeSeekerDocument(document, application.seekerId)),
    },
  };
}
