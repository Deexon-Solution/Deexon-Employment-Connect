import type { Prisma } from "../../generated/prisma/client.js";
import { decodeCursor, paginate, type Page } from "../../lib/pagination.js";
import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { serializeApplicant } from "../application/application.serializers.js";
import { applicantInclude } from "./applicants.service.js";
import { requireEmployerForUser } from "./employer-context.js";

/** An applicant with both placement confirmations, as the employer screens expect. */
export type PlacementOutput = ReturnType<typeof serializeApplicant> & {
  confirmations: { employer: boolean; seeker: boolean };
};

type PlacementRow = { employerConfirmedAt: Date | null; seekerConfirmedAt: Date | null };

/** Adds both confirmation flags to a serialized applicant that has a placement. */
function toPlacementOutput(application: unknown): PlacementOutput {
  const row = application as { offer: { placement: PlacementRow } };
  const placement = row.offer.placement;
  return {
    ...serializeApplicant(application as never),
    confirmations: {
      employer: placement.employerConfirmedAt !== null,
      seeker: placement.seekerConfirmedAt !== null,
    },
  };
}

/** Loads the employer's applications with a placement that match an extra filter. */
async function findPlacements(userId: string, extra: Prisma.ApplicationWhereInput = {}) {
  const employer = await requireEmployerForUser(userId);
  const applications = await prisma.application.findMany({
    where: { job: { employerId: employer.id }, offer: { placement: { isNot: null } }, ...extra },
    include: applicantInclude(),
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  return applications.map(toPlacementOutput);
}

/** Lists the employer's placements with both confirmations, newest first. */
export async function listPlacements(
  userId: string,
  input: { limit: number; cursor?: string | null },
): Promise<Page<PlacementOutput>> {
  const items = await findPlacements(userId);
  return paginate(items, input.limit, decodeCursor(input.cursor));
}

/** Returns one of the employer's placements by application ID, or 404. */
export async function getPlacement(
  userId: string,
  applicationId: string,
): Promise<PlacementOutput> {
  const [item] = await findPlacements(userId, { id: applicationId });
  if (!item) {
    throw new NotFoundError("Placement not found.");
  }
  return item;
}

/**
 * Lists confirmed placements the employer has not reviewed yet, as placements, newest first.
 * Both sides must have confirmed before a worker review is allowed.
 */
export async function listReviewablePlacementsForEmployer(
  userId: string,
  input: { limit: number; cursor?: string | null },
): Promise<Page<PlacementOutput>> {
  const items = await findPlacements(userId, {
    offer: {
      placement: {
        confirmedAt: { not: null },
        reviews: { none: { authorSide: "EMPLOYER" } },
      },
    },
  });
  return paginate(items, input.limit, decodeCursor(input.cursor));
}
