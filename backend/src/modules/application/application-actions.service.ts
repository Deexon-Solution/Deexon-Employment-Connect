import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import { InvalidStateTransitionError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { recordTransition, canTransition } from "./application.transitions.js";
import { serializeApplicationForSeeker } from "./application.serializers.js";
import { confirmationUpdate } from "./placement-confirmation.js";
import { findSeekerApplication } from "./application-query.service.js";
import { seekerApplicationInclude } from "./application-types.js";
import type { SeekerApplication } from "./application-types.js";

/** Builds the employer-facing notification for a seeker-side status change. */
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

/** Reloads an application with its full relations and serializes it for the seeker. */
async function reloadApplication(id: string) {
  const application = await prisma.application.findUnique({
    where: { id },
    include: seekerApplicationInclude,
  });
  return serializeApplicationForSeeker(application!);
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
  return reloadApplication(id);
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
  return reloadApplication(id);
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
  return reloadApplication(id);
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
        data: confirmationUpdate("SEEKER", placement),
      }),
  });
  return reloadApplication(id);
}
