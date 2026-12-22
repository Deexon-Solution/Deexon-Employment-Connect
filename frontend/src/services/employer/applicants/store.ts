import { NotFoundError } from "@/lib/errors";
import { canTransition } from "@/lib/status-transitions";
import { employers, vacancies } from "@/mocks/seeker";
import { mockUsers } from "@/mocks/users";
import { store } from "@/services/seeker/helpers";
import type { Applicant, Application, ApplicationStatus, StatusHistory } from "@/types";
import { requireOwnedVacancy, vacanciesFor } from "../vacancies/store";

const privateNotes = new WeakMap<StatusHistory, string>();

export function applicationsFor(employerId: string) {
  const jobs = new Set(vacanciesFor(employerId).map((job) => job.id));
  return store.applications
    .filter((application) => jobs.has(application.vacancyId))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function requireOwnedApplication(id: string) {
  const application = store.applications.find((item) => item.id === id);
  if (!application) {
    throw new NotFoundError("Applicant not found.");
  }
  try {
    requireOwnedVacancy(application.vacancyId);
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw new NotFoundError("Applicant not found.");
    }
    throw error;
  }
  return application;
}

export function assertTransition(application: Application, next: ApplicationStatus) {
  if (!canTransition(application.status, next)) {
    const label = next.replaceAll("_", " ").toLowerCase();
    throw new Error(`This application can't move to ${label} from its current status.`);
  }
}

export function recordEvent(application: Application, status: ApplicationStatus, note?: string) {
  const date = new Date().toISOString();
  const event: StatusHistory = { status, date };
  if (note?.trim()) {
    // Seekers read the same history, so keep the employer's note out of the shared event.
    privateNotes.set(event, note.trim());
  }
  application.status = status;
  application.updatedAt = date;
  application.statusHistory.push(event);
}

export function notifyApplicant(application: Application, title: string, message: string) {
  const job = vacancies.find((item) => item.id === application.vacancyId);
  store.notifySeeker(application.seekerId, {
    id: `note-${crypto.randomUUID()}`,
    title,
    message: job ? `${message} Job: ${job.title}.` : message,
    read: false,
    createdAt: new Date().toISOString(),
    href: `/seeker/applications/${encodeURIComponent(application.id)}`,
  });
}

export function applicantSnapshot<T extends Application>(
  application: T,
): Applicant & { application: T } {
  const profile =
    application.seekerId === store.profile.userId
      ? store.profile
      : mockUsers.find((user) => user.id === application.seekerId)?.seekerProfile;
  if (!profile) {
    throw new NotFoundError("This applicant's seeker profile isn't available in the demo.");
  }
  const vacancy = vacancies.find((item) => item.id === application.vacancyId);
  const employer = employers.find((item) => item.id === vacancy?.employerId);
  return structuredClone({
    application: {
      ...application,
      vacancy: vacancy ? { ...vacancy, employer } : undefined,
      statusHistory: application.statusHistory.map((event) => ({
        ...event,
        note: privateNotes.get(event) ?? event.note,
      })),
    },
    seeker: {
      profileId: profile.id,
      fullName: profile.fullName,
      location: profile.location,
      skills: profile.skills,
      experience: profile.experience,
      education: profile.education,
      needsAccommodation: profile.needsAccommodation,
      accommodationSharing: profile.accommodationSharing,
      documents: profile.documents,
      educationHistory: profile.educationHistory ?? [],
      experienceHistory: profile.experienceHistory ?? [],
    },
  });
}

export function hasInterview(
  application: Application,
): application is Application & Required<Pick<Application, "interview">> {
  return !!application.interview;
}

export function hasOffer(
  application: Application,
): application is Application & Required<Pick<Application, "offer">> {
  return !!application.offer;
}
