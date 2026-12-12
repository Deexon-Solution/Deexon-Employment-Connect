import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "../employer/employer-context.js";
import { jobInclude } from "./vacancy.repository.js";
import { applicantCountsFor } from "./vacancy-status.js";

/** Zeroed applicant counts used when a vacancy has no applications yet. */
export const emptyCounts = applicantCountsFor([]);

/** Loads a vacancy owned by the signed-in employer, or 404s when it is missing or not theirs. */
export async function findOwnedJob(userId: string, id: string) {
  const employer = await requireEmployerForUser(userId);
  const job = await prisma.job.findUnique({ where: { id }, include: jobInclude });
  if (!job || job.employerId !== employer.id) {
    throw new NotFoundError("Vacancy not found.");
  }
  return job;
}

/** Counts applicants for one vacancy by their current status. */
export async function countsForJob(jobId: string) {
  const applications = await prisma.application.findMany({
    where: { jobId },
    select: { status: true },
  });
  return applicantCountsFor(applications.map((application) => application.status));
}

/** Reads a date input, falling back to now so draft rows always have a closing date. */
export function toDate(value: string | undefined): Date {
  if (value) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

/** Splits an existing vacancy's newline-stored requirements back into form values. */
export function buildRequirementsFrom(job: { requirements: string | null }): string[] {
  if (job.requirements) {
    return job.requirements.split("\n").filter(Boolean);
  }
  return [];
}
