import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import { InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { recordTransition, canTransition } from "../application/application.transitions.js";
import { confirmationUpdate } from "../application/placement-confirmation.js";
import { getPlacement, type PlacementOutput } from "./placements-list.service.js";
import { applicationJobInclude } from "../application/application-vacancy.js";

/** Confirms a placement as the employer, only after the seeker accepted the offer. */
export async function confirmPlacementAsEmployer(
  userId: string,
  applicationId: string,
): Promise<PlacementOutput> {
  const employer = await requireEmployerForUser(userId);
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: applicationJobInclude,
      offer: { include: { placement: true } },
      events: true,
    },
  });
  if (!application || application.job.employerId !== employer.id) {
    throw new NotFoundError("Applicant not found.");
  }
  if (!application.offer?.placement) {
    throw new NotFoundError("Placement not found.");
  }
  const placement = application.offer.placement;
  if (placement.employerConfirmedAt !== null) {
    // Confirming twice is harmless: return the placement as it stands.
    return getPlacement(userId, applicationId);
  }
  const fromStatus = application.status as ApplicationStatus;
  if (!canTransition(fromStatus, "PLACEMENT")) {
    throw new InvalidStateTransitionError(`The employer can't confirm from ${fromStatus}.`, {
      to: ["Confirm after the seeker accepts the offer."],
    });
  }
  const placementId = placement.id;
  await recordTransition({
    applicationId,
    fromStatus,
    toStatus: "PLACEMENT",
    actorUserId: userId,
    notification: {
      userId: application.seekerId,
      title: "Placement confirmed by employer",
      message: "The employer confirmed your placement.",
      href: `/seeker/applications/${applicationId}`,
      emailTo: application.seekerId,
      emailSubject: "Placement confirmed by employer",
    },
    extraWrites: (tx) =>
      tx.placement.update({
        where: { id: placementId },
        data: confirmationUpdate("EMPLOYER", placement),
      }),
  });
  return getPlacement(userId, applicationId);
}
