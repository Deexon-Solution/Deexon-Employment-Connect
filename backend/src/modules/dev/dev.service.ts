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
import {
  approveEmployer,
  requestEmployerChanges as requestEmployerChangesService,
  rejectEmployer,
} from "../admin/admin-verify-employer.service.js";
import {
  publishJob,
  requestJobChanges as requestJobChangesService,
  takeDownJob,
} from "../admin/admin-moderate-job.service.js";

/** Applies a simulated admin verification decision by delegating to the admin verification service. */
export async function reviewEmployerVerification(
  employerId: string,
  input: { status: "VERIFIED" | "REJECTED" | "CHANGES_REQUESTED"; note?: string },
): Promise<EmployerProfileOutput> {
  const employer = await prisma.employer.findUnique({ where: { id: employerId } });
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }
  if (input.status === "VERIFIED") {
    await approveEmployer({ employerId, note: input.note ?? null });
  } else if (input.status === "REJECTED") {
    await rejectEmployer({ employerId, note: input.note ?? "" });
  } else {
    await requestEmployerChangesService({ employerId, note: input.note ?? "" });
  }
  const refreshed = await prisma.employer.findUnique({ where: { id: employerId } });
  return serializeEmployerProfile(refreshed!, await listEmployerDocuments(employer.ownerUserId));
}

/** Applies a simulated admin moderation decision by delegating to the admin job-moderation service. */
export async function moderateVacancy(
  vacancyId: string,
  input: { status: "LIVE" | "CHANGES_REQUESTED" | "CLOSED"; note?: string },
) {
  const job = await prisma.job.findUnique({ where: { id: vacancyId } });
  if (!job) {
    throw new NotFoundError("Vacancy not found.");
  }
  if (input.status === "LIVE") {
    await publishJob({ jobId: vacancyId, note: input.note ?? null });
  } else if (input.status === "CHANGES_REQUESTED") {
    await requestJobChangesService({ jobId: vacancyId, note: input.note ?? "" });
  } else {
    await takeDownJob({ jobId: vacancyId, note: input.note ?? "" });
  }
  const refreshed = await prisma.job.findUnique({
    where: { id: vacancyId },
    include: { ...jobInclude, applications: { select: { status: true } } },
  });
  const counts = applicantCountsFor(
    refreshed!.applications.map((application) => application.status),
  );
  return serializeEmployerVacancy(
    refreshed as unknown as Parameters<typeof serializeEmployerVacancy>[0],
    counts,
  );
}
