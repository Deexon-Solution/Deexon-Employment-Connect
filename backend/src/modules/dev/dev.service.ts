import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { listEmployerDocuments } from "../employer/employer-documents.service.js";
import {
  serializeEmployerProfile,
  type EmployerProfileOutput,
} from "../employer/employer.serializers.js";
import { applicantCountsFor } from "../vacancy/vacancy-status.js";
import { jobInclude } from "../vacancy/vacancy.repository.js";
import { serializeEmployerVacancy } from "../vacancy/vacancy.serializers.js";

/**
 * Applies a simulated admin verification decision so the demo can move an employer to verified or
 * rejected without a real admin console. Only reachable when the dev router is mounted.
 */
export async function reviewEmployerVerification(
  employerId: string,
  input: { status: "VERIFIED" | "REJECTED" | "CHANGES_REQUESTED"; note?: string },
): Promise<EmployerProfileOutput> {
  const employer = await prisma.employer.findUnique({ where: { id: employerId } });
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }
  const updated = await prisma.employer.update({
    where: { id: employerId },
    data: {
      verificationStatus: input.status,
      verificationNote: input.note ?? null,
      verifiedAt: input.status === "VERIFIED" ? new Date() : null,
    },
  });
  return serializeEmployerProfile(updated, await listEmployerDocuments(employer.ownerUserId));
}

/**
 * Applies a simulated admin moderation decision so submitted vacancies can go live or receive a
 * change request. Returns the same employer vacancy shape as the live endpoint.
 */
export async function moderateVacancy(
  vacancyId: string,
  input: { status: "LIVE" | "CHANGES_REQUESTED" | "CLOSED"; note?: string },
) {
  const job = await prisma.job.findUnique({ where: { id: vacancyId } });
  if (!job) {
    throw new NotFoundError("Vacancy not found.");
  }
  const updated = await prisma.job.update({
    where: { id: vacancyId },
    data: {
      status: input.status,
      moderationNote: input.status === "CHANGES_REQUESTED" ? (input.note ?? null) : null,
      ...(input.status === "LIVE" ? { postedDate: new Date() } : {}),
    },
    include: { ...jobInclude, applications: { select: { status: true } } },
  });
  const counts = applicantCountsFor(updated.applications.map((application) => application.status));
  return serializeEmployerVacancy(updated, counts);
}
