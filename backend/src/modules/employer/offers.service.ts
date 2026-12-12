import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import type { OfferStatus } from "../../generated/prisma/enums.js";
import { ConflictError, InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { decodeCursor, encodeCursor } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { recordTransition, canTransition } from "../application/application.transitions.js";
import type { OfferInput } from "./applicants.schemas.js";

type OfferSummary = {
  id: string;
  applicationId: string;
  role: string;
  salaryTerms: string;
  startDate: string;
  accommodationTerms: string;
  status: string;
  respondedAt: string | null;
};

type OfferPage = {
  items: OfferSummary[];
  pageInfo: { nextCursor: string | null; hasMore: boolean; total: number };
};

/** Makes an offer on an application, only from INTERVIEW_COMPLETED. */
export async function makeOffer(userId: string, applicationId: string, input: OfferInput) {
  const employer = await requireEmployerForUser(userId);
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: { include: { employer: true } }, offer: true },
  });
  if (!application || application.job.employerId !== employer.id) {
    throw new NotFoundError("Applicant not found.");
  }
  if (application.offer) {
    throw new ConflictError("An offer already exists for this application.", {
      offer: ["Only one offer per application."],
    });
  }
  const fromStatus = application.status as ApplicationStatus;
  if (!canTransition(fromStatus, "OFFER")) {
    throw new InvalidStateTransitionError(`An offer can't be made from ${fromStatus}.`, {
      to: ["Make an offer after the interview is completed."],
    });
  }
  await recordTransition({
    applicationId,
    fromStatus,
    toStatus: "OFFER",
    actorUserId: userId,
    notification: {
      userId: application.seekerId,
      title: "Offer made",
      message: `You have received an offer for this role.`,
      href: `/seeker/applications/${applicationId}`,
      emailTo: application.seekerId,
      emailSubject: "Offer made",
    },
    extraWrites: (tx) =>
      tx.offer.create({
        data: {
          applicationId,
          role: input.role,
          salaryTerms: input.salaryTerms,
          startDate: new Date(input.startDate),
          accommodationTermsText: input.accommodationTerms,
          status: "WAITING" as OfferStatus,
        },
      }),
  });
  return getOffer(userId, applicationId);
}

/** Lists the employer's offers, optionally filtered by status, newest first. */
export async function listOffers(
  userId: string,
  input: { status?: string; limit: number; cursor?: string | null },
): Promise<OfferPage> {
  const employer = await requireEmployerForUser(userId);
  const offers = await prisma.offer.findMany({
    where: {
      application: { job: { employerId: employer.id } },
      ...(input.status ? { status: input.status as OfferStatus } : {}),
    },
    include: {
      application: {
        include: {
          job: { include: { employer: true } },
          seeker: { include: { seekerProfile: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  const items = offers.map((offer) => ({
    id: offer.id,
    applicationId: offer.applicationId,
    role: offer.role,
    salaryTerms: offer.salaryTerms,
    startDate: offer.startDate.toISOString(),
    accommodationTerms: offer.accommodationTermsText,
    status: offer.status,
    respondedAt: offer.respondedAt?.toISOString() ?? null,
  }));
  const offset = decodeCursor(input.cursor);
  return {
    items: items.slice(offset, offset + input.limit),
    pageInfo: {
      nextCursor: offset + input.limit < items.length ? encodeCursor(offset + input.limit) : null,
      hasMore: offset + input.limit < items.length,
      total: items.length,
    },
  };
}

/** Returns one of the employer's offers, or 404. */
async function getOffer(userId: string, applicationId: string) {
  const employer = await requireEmployerForUser(userId);
  const offer = await prisma.offer.findUnique({
    where: { applicationId },
    include: {
      application: { include: { job: { include: { employer: true } } } },
    },
  });
  if (!offer || offer.application.job.employerId !== employer.id) {
    throw new NotFoundError("Offer not found.");
  }
  return {
    id: offer.id,
    applicationId: offer.applicationId,
    role: offer.role,
    salaryTerms: offer.salaryTerms,
    startDate: offer.startDate.toISOString(),
    accommodationTerms: offer.accommodationTermsText,
    status: offer.status,
    respondedAt: offer.respondedAt?.toISOString() ?? null,
  };
}
