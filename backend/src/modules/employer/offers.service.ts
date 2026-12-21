import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import type { OfferStatus } from "../../generated/prisma/enums.js";
import { ConflictError, InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { recordTransition, canTransition } from "../application/application.transitions.js";
import type { OfferInput } from "./applicants.schemas.js";
import { applicationJobInclude } from "../application/application-vacancy.js";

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

/** Makes an offer on an application, only from INTERVIEW_COMPLETED. */
export async function makeOffer(userId: string, applicationId: string, input: OfferInput) {
  const employer = await requireEmployerForUser(userId);
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: applicationJobInclude, offer: true },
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
          startDate: new Date(input.startDate.slice(0, 10)),
          accommodationTermsText: input.accommodationTerms,
          status: "WAITING" as OfferStatus,
        },
      }),
  });
  return getOffer(userId, applicationId);
}

/** Returns one of the employer's offers, or 404. */
async function getOffer(userId: string, applicationId: string): Promise<OfferSummary> {
  const employer = await requireEmployerForUser(userId);
  const offer = await prisma.offer.findUnique({
    where: { applicationId },
    include: {
      application: { include: { job: applicationJobInclude } },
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
