import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import type { Prisma } from "../../generated/prisma/client.js";
import {
  DuplicateApplicationError,
  EmailNotVerifiedError,
  InvalidStateTransitionError,
  NotFoundError,
  OwnVacancyError,
  ProfileIncompleteError,
  ValidationError,
  VacancyClosedError,
} from "../../lib/errors.js";
import { sendEmail } from "../../lib/mailer.js";
import { prisma } from "../../lib/prisma.js";
import { recordTransition, canTransition } from "./application.transitions.js";
import { serializeApplicationForSeeker } from "./application.serializers.js";
import type { ApplyInput } from "./application.schemas.js";

const REQUIRED_SKILL_COUNT = 1;

type SeekerApplication = Prisma.ApplicationGetPayload<{
  include: {
    job: { include: { employer: true } };
    events: { orderBy: { createdAt: "asc" } };
    interview: true;
    offer: { include: { placement: true } };
  };
}>;

type PlacedApplication = SeekerApplication;

/** Checks the profile fields the frontend requires before applying. */
function profileMissingFields(profile: {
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

/** Ensures a CV document linked to an application belongs to the seeker and is ready. */
function assertCvDocument(
  document: {
    id: string;
    ownerUserId: string;
    type: string;
    status: string;
  },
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

/** Finds one of the seeker's own applications by id, or 404. */
async function findSeekerApplication(userId: string, id: string): Promise<SeekerApplication> {
  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      job: { include: { employer: true } },
      events: { orderBy: { createdAt: "asc" } },
      interview: true,
      offer: { include: { placement: true } },
    },
  });
  if (!application || application.seekerId !== userId) {
    throw new NotFoundError("Application not found.");
  }
  return application;
}

/** Loads a vacancy the seeker may apply to, or throws when it is unavailable. */
async function findAppliableVacancy(id: string) {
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

  const missing = profileMissingFields({
    ...seeker.seekerProfile,
    documents: seeker.documents,
  });
  if (Object.keys(missing).length > 0) {
    throw new ProfileIncompleteError("Complete your profile before applying.", missing);
  }

  const existing = await prisma.application.findUnique({
    where: { jobId_seekerId: { jobId: input.vacancyId, seekerId: userId } },
  });
  if (existing) {
    throw new DuplicateApplicationError();
  }

  let cvDocumentId: string | null = null;
  if (input.cvDocumentId) {
    const document = await prisma.document.findUnique({ where: { id: input.cvDocumentId } });
    if (!document) {
      throw new NotFoundError("CV document not found.");
    }
    assertCvDocument(document, userId);
    cvDocumentId = document.id;
  }

  const employerUser = await prisma.user.findUnique({
    where: { id: job.employer.ownerUserId },
    select: { id: true, email: true },
  });

  const title = job.title;
  const seekerName = seeker.seekerProfile.fullName;
  let createdId = "";
  await prisma.$transaction(async (tx) => {
    const created = await tx.application.create({
      data: {
        jobId: input.vacancyId,
        seekerId: userId,
        coverNote: input.coverNote ?? null,
        cvDocumentId,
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
        actorUserId: userId,
      },
    });
    await tx.notification.create({
      data: {
        userId: employerUser?.id ?? "",
        title: "New application",
        message: `${seekerName} applied to ${title}.`,
        href: `/employer/applications/${created.id}`,
        readAt: null,
      },
    });
  });

  try {
    await sendApplicationEmail(
      employerUser?.email ?? "",
      "New application",
      `${seekerName} applied to ${title}.`,
    );
  } catch {
    // A failed email never fails the request.
  }

  const full = await prisma.application.findUnique({
    where: { id: createdId },
    include: {
      job: { include: { employer: true } },
      events: { orderBy: { createdAt: "asc" } },
    },
  });
  return serializeApplicationForSeeker(full as NonNullable<typeof full>);
}

/** Lists the signed-in seeker's applications, newest first, with an optional status filter. */
export async function listApplications(
  userId: string,
  input: { status?: ApplicationStatus; limit: number; cursor?: string | null },
) {
  const applications = await prisma.application.findMany({
    where: { seekerId: userId, ...(input.status ? { status: input.status } : {}) },
    include: {
      job: { include: { employer: true } },
      events: { orderBy: { createdAt: "asc" } },
    },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  return applications.map((application) =>
    serializeApplicationForSeeker(application as NonNullable<typeof application>),
  );
}

/** Returns one of the signed-in seeker's applications. */
export async function getApplication(userId: string, id: string) {
  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      job: { include: { employer: true } },
      events: { orderBy: { createdAt: "asc" } },
      interview: true,
      offer: { include: { placement: true } },
    },
  });
  if (!application || application.seekerId !== userId) {
    throw new NotFoundError("Application not found.");
  }
  return serializeApplicationForSeeker(application as PlacedApplication);
}

/** Withdraws an application from a status the transitions allow. */
export async function withdrawApplication(userId: string, id: string) {
  const application = await findSeekerApplication(userId, id);
  const fromStatus = application.status as ApplicationStatus;
  if (!canTransition(fromStatus, "WITHDRAWN")) {
    throw new InvalidStateTransitionError("This application can no longer be withdrawn.");
  }
  await recordTransition({
    applicationId: id,
    fromStatus,
    toStatus: "WITHDRAWN",
    actorUserId: userId,
    notification: await employerNotification(
      application,
      "Application withdrawn",
      "The applicant withdrew their application.",
    ),
  });
  return serializeApplicationForSeeker(
    (await prisma.application.findUnique({
      where: { id },
      include: { job: { include: { employer: true } }, events: { orderBy: { createdAt: "asc" } } },
    })) as SeekerApplication,
  );
}

/** Accepts an offer, creating a placement pending both confirmations. */
export async function acceptOffer(userId: string, id: string) {
  const application = await findSeekerApplication(userId, id);
  const fromStatus = application.status as ApplicationStatus;
  if (!application.offer) {
    throw new NotFoundError("Offer not found.");
  }
  if (!canTransition(fromStatus, "PLACEMENT")) {
    throw new InvalidStateTransitionError("This offer can no longer be accepted.");
  }
  await recordTransition({
    applicationId: id,
    fromStatus,
    toStatus: "PLACEMENT",
    actorUserId: userId,
    notification: await employerNotification(
      application,
      "Offer accepted",
      "The applicant accepted your offer.",
    ),
    extraWrites: (tx) =>
      tx.placement.create({
        data: { offerId: application.offer!.id },
      }),
  });
  return serializeApplicationForSeeker(
    (await prisma.application.findUnique({
      where: { id },
      include: {
        job: { include: { employer: true } },
        events: { orderBy: { createdAt: "asc" } },
        offer: { include: { placement: true } },
      },
    })) as PlacedApplication,
  );
}

/** Declines an offer. */
export async function declineOffer(userId: string, id: string) {
  const application = await findSeekerApplication(userId, id);
  const fromStatus = application.status as ApplicationStatus;
  if (!application.offer) {
    throw new NotFoundError("Offer not found.");
  }
  if (!canTransition(fromStatus, "OFFER_DECLINED")) {
    throw new InvalidStateTransitionError("This offer can no longer be declined.");
  }
  await recordTransition({
    applicationId: id,
    fromStatus,
    toStatus: "OFFER_DECLINED",
    actorUserId: userId,
    notification: await employerNotification(
      application,
      "Offer declined",
      "The applicant declined your offer.",
    ),
  });
  return serializeApplicationForSeeker(
    (await prisma.application.findUnique({
      where: { id },
      include: {
        job: { include: { employer: true } },
        events: { orderBy: { createdAt: "asc" } },
        offer: true,
      },
    })) as SeekerApplication,
  );
}

/** Confirms the seeker started work on a placement. */
export async function confirmPlacement(userId: string, id: string) {
  const application = await findSeekerApplication(userId, id);
  const fromStatus = application.status as ApplicationStatus;
  if (!application.offer?.placement) {
    throw new NotFoundError("Placement not found.");
  }
  const placement = application.offer.placement;
  const seekerAlreadyConfirmed = placement.seekerConfirmedAt !== null;
  if (!canTransition(fromStatus, "PLACEMENT")) {
    throw new InvalidStateTransitionError("This placement can no longer be confirmed.");
  }
  if (seekerAlreadyConfirmed) {
    throw new ValidationError("This placement is already confirmed.");
  }
  const placementId = placement.id;
  await recordTransition({
    applicationId: id,
    fromStatus,
    toStatus: "PLACEMENT",
    actorUserId: userId,
    notification: await employerNotification(
      application,
      "Placement confirmed",
      "The applicant confirmed that they started work.",
    ),
    extraWrites: (tx) =>
      tx.placement.update({
        where: { id: placementId },
        data: { seekerConfirmedAt: new Date() },
      }),
  });
  return serializeApplicationForSeeker(
    (await prisma.application.findUnique({
      where: { id },
      include: {
        job: { include: { employer: true } },
        events: { orderBy: { createdAt: "asc" } },
        offer: { include: { placement: true } },
      },
    })) as PlacedApplication,
  );
}

async function employerNotification(
  application: SeekerApplication,
  title: string,
  message: string,
) {
  return {
    userId: application.job.employer.ownerUserId,
    title,
    message,
    href: `/employer/applications/${application.job.id}`,
    emailTo: application.job.employer.ownerUserId,
    emailSubject: title,
  };
}

async function sendApplicationEmail(to: string, subject: string, text: string): Promise<void> {
  try {
    await sendEmail({ to, subject, text });
  } catch {
    // A failed email never fails the request.
  }
}
