import {
  DuplicateApplicationError,
  EmailNotVerifiedError,
  NotFoundError,
  OwnVacancyError,
  ProfileIncompleteError,
} from "../../lib/errors.js";
import { sendEmail } from "../../lib/mailer.js";
import { prisma } from "../../lib/prisma.js";
import { serializeApplicationForSeeker } from "./application.serializers.js";
import type { ApplyInput } from "./application.schemas.js";
import {
  assertCvDocument,
  findAppliableVacancy,
  loadSeekerForApply,
  profileMissingFields,
} from "./application-apply.helpers.js";
import { applicationJobInclude } from "./application-vacancy.js";

/** Validates and returns the attached CV document id, or null when none was chosen. */
async function resolveCvDocument(cvDocumentId: string | undefined, userId: string) {
  if (!cvDocumentId) {
    return null;
  }
  const document = await prisma.document.findUnique({ where: { id: cvDocumentId } });
  if (!document) {
    throw new NotFoundError("CV document not found.");
  }
  assertCvDocument(document, userId);
  return document.id;
}

/** Creates the application, its first status event and the employer notification atomically. */
async function createApplication(input: {
  vacancyId: string;
  userId: string;
  coverNote?: string | undefined;
  cvDocumentId: string | null;
  employerUserId: string | undefined;
  seekerName: string;
  title: string;
}) {
  let createdId = "";
  await prisma.$transaction(async (tx) => {
    const created = await tx.application.create({
      data: {
        jobId: input.vacancyId,
        seekerId: input.userId,
        coverNote: input.coverNote ?? null,
        cvDocumentId: input.cvDocumentId,
        status: "SUBMITTED",
      },
      include: { events: true, job: true },
    });
    createdId = created.id;
    await tx.applicationStatusEvent.create({
      data: {
        applicationId: created.id,
        fromStatus: null,
        toStatus: "SUBMITTED",
        actorUserId: input.userId,
      },
    });
    await tx.notification.create({
      data: {
        userId: input.employerUserId ?? "",
        title: "New application",
        message: `${input.seekerName} applied to ${input.title}.`,
        href: `/employer/applications/${created.id}`,
        readAt: null,
      },
    });
  });
  return createdId;
}

/** Emails the employer about a new application, swallowing delivery failures. */
async function sendApplicationEmail(to: string, subject: string, text: string): Promise<void> {
  try {
    await sendEmail({ to, subject, text });
  } catch {
    // A failed email never fails the request.
  }
}

/** Applies to a vacancy on behalf of the signed-in seeker. */
export async function apply(
  userId: string,
  input: ApplyInput & { emailVerifiedAt: Date | null; employerIds: string[] },
): Promise<ReturnType<typeof serializeApplicationForSeeker>> {
  const { emailVerifiedAt, employerIds } = input;
  if (emailVerifiedAt === null) {
    throw new EmailNotVerifiedError();
  }

  const job = await findAppliableVacancy(input.vacancyId);
  if (job.employer.ownerUserId === userId || employerIds.includes(job.employerId)) {
    throw new OwnVacancyError();
  }

  const { profile, documents } = await loadSeekerForApply(userId);
  const missing = profileMissingFields({ ...profile, documents });
  if (Object.keys(missing).length > 0) {
    throw new ProfileIncompleteError("Complete your profile before applying.", missing);
  }

  const existing = await prisma.application.findUnique({
    where: { jobId_seekerId: { jobId: input.vacancyId, seekerId: userId } },
  });
  if (existing) {
    throw new DuplicateApplicationError();
  }

  const cvDocumentId = await resolveCvDocument(input.cvDocumentId, userId);
  const employerUser = await prisma.user.findUnique({
    where: { id: job.employer.ownerUserId },
    select: { id: true, email: true },
  });
  const seekerName = profile.fullName;
  const createdId = await createApplication({
    vacancyId: input.vacancyId,
    userId,
    coverNote: input.coverNote,
    cvDocumentId,
    employerUserId: employerUser?.id,
    seekerName,
    title: job.title,
  });

  await sendApplicationEmail(
    employerUser?.email ?? "",
    "New application",
    `${seekerName} applied to ${job.title}.`,
  );

  const full = await prisma.application.findUnique({
    where: { id: createdId },
    include: {
      job: applicationJobInclude,
      events: { orderBy: { createdAt: "asc" } },
    },
  });
  return serializeApplicationForSeeker(full as NonNullable<typeof full>);
}
