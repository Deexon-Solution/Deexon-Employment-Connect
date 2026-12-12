import { NotFoundError, ValidationError, VacancyClosedError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

const REQUIRED_SKILL_COUNT = 1;

/** Collects the profile fields the frontend requires before an application is allowed. */
export function profileMissingFields(profile: {
  phone: string | null;
  location: string | null;
  skills: { skill: { name: string } }[];
  documents: { type: string; status: string }[];
}): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  if (!profile.phone?.trim()) {
    details.phone = ["Enter your phone number."];
  }
  if (!profile.location?.trim()) {
    details.location = ["Enter your location."];
  }
  if (profile.skills.length < REQUIRED_SKILL_COUNT) {
    details.skills = ["Add at least one skill."];
  }
  const hasReadyCv = profile.documents.some(
    (document) => document.type === "CV" && document.status === "READY",
  );
  if (!hasReadyCv) {
    details.cvDocument = ["Upload a ready CV."];
  }
  return details;
}

/** Ensures a CV document belongs to the seeker and is ready to attach. */
export function assertCvDocument(
  document: { id: string; ownerUserId: string; type: string; status: string },
  userId: string,
): void {
  if (document.ownerUserId !== userId) {
    throw new NotFoundError("CV document not found.");
  }
  if (document.type !== "CV" || document.status !== "READY") {
    throw new ValidationError("Choose a ready CV document.", {
      cvDocument: ["Upload a ready CV before applying."],
    });
  }
}

/** Loads a vacancy the seeker may apply to, or throws when it is unavailable. */
export async function findAppliableVacancy(id: string) {
  const job = await prisma.job.findUnique({
    where: { id },
    include: { employer: { select: { id: true, name: true, ownerUserId: true } } },
  });
  if (!job) {
    throw new NotFoundError("Vacancy not found.");
  }
  if (job.status !== "LIVE") {
    throw new VacancyClosedError();
  }
  if (job.closingDate <= new Date()) {
    throw new VacancyClosedError();
  }
  return job;
}

/** Loads the seeker profile and documents used for the apply-time completeness check. */
export async function loadSeekerForApply(userId: string) {
  const seeker = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      seekerProfile: {
        include: {
          skills: { include: { skill: true } },
        },
      },
      documents: true,
    },
  });
  if (!seeker || !seeker.seekerProfile) {
    throw new NotFoundError("Seeker profile not found.");
  }
  return { profile: seeker.seekerProfile, documents: seeker.documents };
}
