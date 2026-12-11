import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import { ConflictError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "./employer-context.js";
import { recordTransition, canTransition } from "../application/application.transitions.js";
import { serializeApplicationForEmployer } from "../application/application.serializers.js";

type PlacementOutput = {
  application: ReturnType<typeof serializeApplicationForEmployer>;
  confirmations: { employer: boolean; seeker: boolean };
  placement: { id: string; confirmed: boolean; confirmedAt?: string };
};

/** Confirms a placement as the employer, only after the seeker accepted the offer. */
export async function confirmPlacementAsEmployer(
  userId: string,
  applicationId: string,
): Promise<PlacementOutput> {
  const employer = await requireEmployerForUser(userId);
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: {
      job: { include: { employer: true } },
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
  const fromStatus = application.status as ApplicationStatus;
  if (!canTransition(fromStatus, "PLACEMENT")) {
    throw new ValidationError(`The employer can't confirm from ${fromStatus}.`, {
      to: ["Confirm after the seeker accepts the offer."],
    });
  }
  const placement = application.offer.placement;
  if (placement.employerConfirmedAt !== null) {
    throw new ConflictError("This placement is already confirmed by the employer.", {
      placement: ["The employer already confirmed this placement."],
    });
  }
  const placementId = placement.id;
  const seekerAlreadyConfirmed = placement.seekerConfirmedAt !== null;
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
        data: { employerConfirmedAt: new Date() },
      }),
  });
  return buildPlacementOutput(application, seekerAlreadyConfirmed);
}

/** Lists the employer's placements with both confirmations. */
export async function listPlacements(userId: string): Promise<PlacementOutput[]> {
  const employer = await requireEmployerForUser(userId);
  const applications = await prisma.application.findMany({
    where: {
      job: { employerId: employer.id },
      offer: { placement: {} },
    },
    include: {
      job: { include: { employer: true } },
      seeker: {
        include: {
          seekerProfile: {
            include: { skills: { include: { skill: true } } },
          },
          documents: true,
        },
      },
      events: true,
      offer: { include: { placement: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  return applications.map((application) => {
    const placement = application.offer!.placement!;
    const confirmed =
      placement.employerConfirmedAt !== null && placement.seekerConfirmedAt !== null;
    return {
      application: serializeApplicationForEmployer(
        application as unknown as Parameters<typeof serializeApplicationForEmployer>[0],
      ),
      confirmations: {
        employer: placement.employerConfirmedAt !== null,
        seeker: placement.seekerConfirmedAt !== null,
      },
      placement: {
        id: placement.id,
        confirmed,
        confirmedAt: placement.confirmedAt?.toISOString(),
      },
    };
  });
}

function buildPlacementOutput(
  application: Parameters<typeof serializeApplicationForEmployer>[0],
  seekerAlreadyConfirmed: boolean,
): PlacementOutput {
  const placement = application.offer!.placement!;
  const confirmed = placement.employerConfirmedAt !== null && seekerAlreadyConfirmed;
  return {
    application: serializeApplicationForEmployer(
      application as unknown as Parameters<typeof serializeApplicationForEmployer>[0],
    ),
    confirmations: {
      employer: true,
      seeker: seekerAlreadyConfirmed,
    },
    placement: {
      id: placement.id,
      confirmed,
      confirmedAt: placement.confirmedAt?.toISOString(),
    },
  };
}
