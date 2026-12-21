import { apiRequest } from "@/lib/api";
import {
  reviewListResponseSchema,
  reviewResponseSchema,
  reviewablePlacementListResponseSchema,
} from "@/schemas/contracts";
import type { ReviewService } from "./types";

export const createReview: ReviewService["createReview"] = async (input) =>
  apiRequest(
    "/v1/me/reviews",
    {
      method: "POST",
      body: JSON.stringify({
        placementId: input.placementId,
        rating: input.rating,
        comment: input.comment,
      }),
    },
    reviewResponseSchema,
  );

export const listReviewablePlacements: ReviewService["listReviewablePlacements"] = async () => {
  const data = await apiRequest(
    "/v1/me/reviews/reviewable-placements",
    undefined,
    reviewablePlacementListResponseSchema,
  );
  return data.items;
};

export const listMyReviews: ReviewService["listMyReviews"] = async () => {
  const data = await apiRequest("/v1/me/reviews", undefined, reviewListResponseSchema);
  return data.items;
};

export const listEmployerReviews: ReviewService["listEmployerReviews"] = async (employerId) => {
  const data = await apiRequest(
    `/v1/employers/${encodeURIComponent(employerId)}/reviews`,
    undefined,
    reviewListResponseSchema,
  );
  return data.items;
};
