import type { ReviewAuthorSide } from "../../generated/prisma/enums.js";
import { ConflictError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "../employer/employer-context.js";

export type ReviewablePlacementOutput = {
  id: string;
  employerId: string;
  employerName: string;
  vacancyTitle: string;
  confirmedAt: string | null;
};

export type ReviewOutput = {
  id: string;
  placementId: string;
  reviewerId: string;
  employerId: string;
  rating: number;
  comment: string;
  status: string;
  createdAt: string;
};

type PlacementRow = {
  id: string;
  confirmedAt: Date | null;
  offer: {
    application: {
      seekerId: string;
      job: { id: string; employerId: string; employer: { name: string }; title: string };
    };
  };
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

/** Creates a review for a confirmed placement, deriving the employer from the placement. */
export async function createReview(
  userId: string,
  authorSide: ReviewAuthorSide,
  input: { placementId: string; rating: number; comment: string },
): Promise<ReviewOutput> {
  let placement: PlacementRow | null;
  let employerId: string;

  if (authorSide === "SEEKER") {
    placement = await prisma.placement.findUnique({
      where: { id: input.placementId },
      include: {
        offer: {
          include: {
            application: {
              include: { job: { include: { employer: true } } },
            },
          },
        },
      },
    });
    if (!placement || placement.offer.application.seekerId !== userId) {
      throw new NotFoundError("Placement not found.");
    }
    employerId = placement.offer.application.job.employerId;
  } else {
    const employer = await requireEmployerForUser(userId);
    placement = await prisma.placement.findUnique({
      where: { id: input.placementId },
      include: {
        offer: {
          include: {
            application: {
              include: { job: { include: { employer: true } } },
            },
          },
        },
      },
    });
    if (!placement || placement.offer.application.job.employerId !== employer.id) {
      throw new NotFoundError("Placement not found.");
    }
    employerId = employer.id;
  }

  if (!placement.confirmedAt) {
    throw new ConflictError("Reviews are only available after the placement is confirmed.", {
      placement: ["The placement must be confirmed before it can be reviewed."],
    });
  }

  const existing = await prisma.review.findFirst({
    where: { placementId: placement.id, reviewerId: userId },
  });
  if (existing) {
    throw new ConflictError("You have already reviewed this placement.", {
      placement: ["You already reviewed this placement."],
    });
  }

  const review = await prisma.review.create({
    data: {
      placementId: placement.id,
      reviewerId: userId,
      employerId,
      authorSide,
      rating: input.rating,
      comment: input.comment,
      status: "VISIBLE",
    },
  });

  await updateEmployerRating(employerId);

  return serializeReview(review);
}

/** Lists the reviews written by the signed-in user, newest first. */
export async function listMyReviews(
  userId: string,
  authorSide: ReviewAuthorSide,
): Promise<ReviewOutput[]> {
  const reviews = await prisma.review.findMany({
    where: { reviewerId: userId, authorSide },
    orderBy: { createdAt: "desc" },
  });
  return reviews.map(serializeReview);
}

/** Lists visible reviews for an employer, newest first, with average rating and count. */
export async function listEmployerReviews(employerId: string): Promise<{
  items: ReviewOutput[];
  averageRating: number;
  reviewCount: number;
}> {
  const reviews = await prisma.review.findMany({
    where: { employerId, status: "VISIBLE" },
    orderBy: { createdAt: "desc" },
  });
  const items = reviews.map(serializeReview);
  const reviewCount = items.length;
  const averageRating =
    reviewCount > 0
      ? Math.round((items.reduce((sum, item) => sum + item.rating, 0) / reviewCount) * 10) / 10
      : 0;
  return { items, averageRating, reviewCount };
}

function serializeReview(review: {
  id: string;
  placementId: string;
  reviewerId: string;
  employerId: string;
  rating: number;
  comment: string;
  status: string;
  createdAt: Date;
}): ReviewOutput {
  return {
    id: review.id,
    placementId: review.placementId,
    reviewerId: review.reviewerId,
    employerId: review.employerId,
    rating: review.rating,
    comment: review.comment,
    status: review.status,
    createdAt: review.createdAt.toISOString(),
  };
}

/** Recomputes an employer's average rating and review count from visible reviews. */
async function updateEmployerRating(employerId: string): Promise<void> {
  const aggregation = await prisma.review.aggregate({
    where: { employerId, status: "VISIBLE" },
    _avg: { rating: true },
    _count: true,
  });
  const count = aggregation._count;
  const average = aggregation._avg.rating ?? 0;
  await prisma.employer.update({
    where: { id: employerId },
    data: {
      averageRating: Math.round((average ?? 0) * 10) / 10,
      reviewCount: count,
    },
  });
}
