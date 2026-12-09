import { employers, reviews, vacancies } from "@/mocks/seeker";
import { currentUserId, store, wait } from "../helpers";
import type { Review } from "@/types";
import type { ReviewService, ReviewablePlacement } from "./types";

export const createReview: ReviewService["createReview"] = async (input) => {
  const reviewerId = currentUserId();
  if (
    reviews.some(
      (review) => review.placementId === input.placementId && review.reviewerId === reviewerId,
    )
  ) {
    throw new Error("You already reviewed this placement.");
  }
  const application = store.applications.find((item) => item.placement?.id === input.placementId);
  if (!application?.placement?.confirmed)
    throw new Error("Reviews are available after placement is confirmed.");
  const review = {
    id: `review-${Date.now()}`,
    ...input,
    reviewerId,
    status: "VISIBLE" as const,
    createdAt: new Date().toISOString(),
  };
  reviews.push(review);
  return wait(review);
};

export const listReviewablePlacements: ReviewService["listReviewablePlacements"] = async () => {
  const reviewerId = currentUserId();
  const reviewed = new Set(
    reviews
      .filter((review) => review.reviewerId === reviewerId)
      .map((review) => review.placementId),
  );
  const result: ReviewablePlacement[] = [];
  for (const application of store.applications) {
    const placement = application.placement;
    if (application.seekerId !== reviewerId || !placement?.confirmed || reviewed.has(placement.id))
      continue;
    const vacancy = vacancies.find((item) => item.id === application.vacancyId);
    const employer = employers.find((item) => item.id === vacancy?.employerId);
    if (!vacancy || !employer) continue;
    result.push({
      id: placement.id,
      employerId: employer.id,
      employerName: employer.name,
      vacancyTitle: vacancy.title,
      confirmedAt: placement.confirmedAt,
    });
  }
  return wait(result);
};

export const listMyReviews: ReviewService["listMyReviews"] = async (): Promise<Review[]> => {
  const reviewerId = currentUserId();
  return wait(reviews.filter((review) => review.reviewerId === reviewerId));
};

export const listEmployerReviews: ReviewService["listEmployerReviews"] = async (employerId) => {
  return wait(
    reviews
      .filter((review) => review.employerId === employerId && review.status === "VISIBLE")
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
  );
};
