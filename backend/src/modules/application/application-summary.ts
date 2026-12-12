import type { Application, Job } from "../../generated/prisma/client.js";
import type {
  ApplicationOutput,
  EventRow,
  VacancySummary,
} from "./application-serializer.types.js";

type InterviewRow = {
  scheduledAt: Date | null;
  mode: string;
  notes: string | null;
};

type PlacementRow = {
  id: string;
  employerConfirmedAt: Date | null;
  seekerConfirmedAt: Date | null;
  confirmedAt: Date | null;
};

type OfferRow = {
  id: string;
  role: string;
  salaryTerms: string;
  startDate: Date;
  accommodationTermsText: string;
  placement?: PlacementRow | null;
};

/** An application with the relations needed to serialize a full API view. */
export type ApplicationWithRelations = Application & {
  job: Job;
  events: EventRow[];
  interview?: InterviewRow | null;
  offer?: OfferRow | null;
};

/** Converts a date to an ISO date-only string, or an empty string when null. */
function toDateString(value: Date | null): string {
  return value ? value.toISOString().slice(0, 10) : "";
}

/** Converts a date to an ISO time-only string (`HH:mm`), or an empty string when null. */
function toTimeString(value: Date | null): string {
  return value ? value.toISOString().slice(11, 16) : "";
}

/** Condenses a job row into the vacancy summary embedded in application responses. */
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

/** Maps stored status events to the API history, oldest first, optionally including notes. */
function historyFromEvents(events: EventRow[], includeNote = false) {
  return [...events]
    .sort((first, second) => first.createdAt.getTime() - second.createdAt.getTime())
    .map((event) => ({
      status: event.toStatus,
      date: event.createdAt.toISOString(),
      ...(includeNote && event.note ? { note: event.note } : {}),
    }));
}

/** Builds the shared application output, optionally including employer-only private notes. */
export function buildApplicationOutput(
  application: ApplicationWithRelations,
  includeNote = false,
): ApplicationOutput {
  return {
    id: application.id,
    vacancyId: application.jobId,
    seekerId: application.seekerId,
    status: application.status,
    appliedAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString(),
    statusHistory: historyFromEvents(application.events, includeNote),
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
