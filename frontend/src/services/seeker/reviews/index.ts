import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { ReviewService } from "./types";

export type * from "./types";

const USE_API = apiFor("seeker");
export const createReview: ReviewService["createReview"] = USE_API
  ? http.createReview
  : mock.createReview;
export const listReviewablePlacements: ReviewService["listReviewablePlacements"] = USE_API
  ? http.listReviewablePlacements
  : mock.listReviewablePlacements;
export const listMyReviews: ReviewService["listMyReviews"] = USE_API
  ? http.listMyReviews
  : mock.listMyReviews;
export const listEmployerReviews: ReviewService["listEmployerReviews"] = USE_API
  ? http.listEmployerReviews
  : mock.listEmployerReviews;
