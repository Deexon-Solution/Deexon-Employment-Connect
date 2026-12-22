import type { serializePublicVacancy } from "../vacancy/public-vacancy.serializers.js";
import type { ApplicationStatus, DocumentType } from "../../generated/prisma/client.js";
import type { EducationEntryOutput } from "../education/education.serializer.js";
import type { ExperienceEntryOutput } from "../experience/experience.serializer.js";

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
  vacancy?: VacancySummary | ReturnType<typeof serializePublicVacancy>;
};

export type SeekerDocumentOutput = {
  id: string;
  name: string;
  type: DocumentType;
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
    educationHistory: EducationEntryOutput<SeekerDocumentOutput>[];
    experienceHistory: ExperienceEntryOutput<SeekerDocumentOutput>[];
  };
};

/** One status event as stored on the application. */
export type EventRow = {
  toStatus: ApplicationStatus;
  createdAt: Date;
  note?: string | null;
};
