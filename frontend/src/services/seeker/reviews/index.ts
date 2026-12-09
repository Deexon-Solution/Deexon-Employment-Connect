import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { ReviewService } from "./types";

export type * from "./types";

export const createReview: ReviewService["createReview"] = USE_MOCKS
  ? mock.createReview
  : http.createReview;
export const listReviewablePlacements: ReviewService["listReviewablePlacements"] = USE_MOCKS
  ? mock.listReviewablePlacements
  : http.listReviewablePlacements;
export const listMyReviews: ReviewService["listMyReviews"] = USE_MOCKS
  ? mock.listMyReviews
  : http.listMyReviews;
export const listEmployerReviews: ReviewService["listEmployerReviews"] = USE_MOCKS
  ? mock.listEmployerReviews
  : http.listEmployerReviews;
