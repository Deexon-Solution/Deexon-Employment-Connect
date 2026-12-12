import type { ReviewAuthorSide } from "../../generated/prisma/enums.js";
import { prisma } from "../../lib/prisma.js";

export type ReviewablePlacementOutput = {
  id: string;
  employerId: string;
  employerName: string;
  vacancyTitle: string;
  confirmedAt: string | null;
};

/** Returns confirmed placements the signed-in user has not yet reviewed, for the given author side. */
export async function listReviewablePlacements(
  userId: string,
  authorSide: ReviewAuthorSide,
): Promise<ReviewablePlacementOutput[]> {
  const where =
    authorSide === "SEEKER"
      ? {
          offer: {
            application: { seekerId: userId },
            placement: { confirmedAt: { not: null } },
          },
        }
      : {
          offer: {
            application: { job: { employer: { ownerUserId: userId } } },
            placement: { confirmedAt: { not: null } },
          },
        };

  const placements = await prisma.placement.findMany({
    where,
    include: {
      offer: {
        include: {
          application: {
            include: { job: { include: { employer: true } } },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const placementIds = placements.map((row) => row.id);
  const reviewed = await prisma.review.findMany({
    where: { reviewerId: userId, placementId: { in: placementIds } },
    select: { placementId: true },
  });
  const reviewedIds = new Set(reviewed.map((row) => row.placementId));

  return placements
    .filter((row) => !reviewedIds.has(row.id))
    .map((row) => {
      const job = row.offer.application.job;
      return {
        id: row.id,
        employerId: job.employerId,
        employerName: job.employer.name,
        vacancyTitle: job.title,
        confirmedAt: row.confirmedAt?.toISOString() ?? null,
      };
    });
}
