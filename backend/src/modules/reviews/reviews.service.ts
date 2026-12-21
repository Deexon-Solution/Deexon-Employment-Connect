import type { ReviewAuthorSide } from "../../generated/prisma/enums.js";
import { ConflictError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { requireEmployerForUser } from "../employer/employer-context.js";
import { updateEmployerRating } from "./employer-reviews.service.js";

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

/** Creates a review for a confirmed placement, deriving the employer from the placement. */
export async function createReview(
  userId: string,
  authorSide: ReviewAuthorSide,
  input: { placementId: string; rating: number; comment: string; performance?: string },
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

  // One review per side per placement, the same rule the database enforces.
  const existing = await prisma.review.findFirst({
    where: { placementId: placement.id, authorSide },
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
      performance: input.performance ?? null,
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
): Promise<(ReviewOutput & { employerName: string })[]> {
  const reviews = await prisma.review.findMany({
    where: { reviewerId: userId, authorSide },
    include: { employer: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return reviews.map((review) => ({
    ...serializeReview(review),
    employerName: review.employer.name,
  }));
}

/** Serializes a stored review row into the API review shape. */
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
