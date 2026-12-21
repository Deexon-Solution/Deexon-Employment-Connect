import { prisma } from "../../lib/prisma.js";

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

/** Lists visible reviews for an employer, newest first, with average rating and count. */
export async function listEmployerReviews(employerId: string): Promise<{
  items: ReviewOutput[];
  averageRating: number;
  reviewCount: number;
}> {
  const reviews = await prisma.review.findMany({
    where: { employerId, status: "VISIBLE", authorSide: "SEEKER" },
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

/** Recomputes an employer's average rating and review count from visible reviews. */
export async function updateEmployerRating(employerId: string): Promise<void> {
  const aggregation = await prisma.review.aggregate({
    where: { employerId, status: "VISIBLE", authorSide: "SEEKER" },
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
