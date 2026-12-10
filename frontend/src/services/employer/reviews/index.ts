import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerReviewService } from "./types";

export type * from "./types";

export const listReviewablePlacements: EmployerReviewService["listReviewablePlacements"] = USE_MOCKS
  ? mock.listReviewablePlacements
  : http.listReviewablePlacements;
export const createWorkerReview: EmployerReviewService["createWorkerReview"] = USE_MOCKS
  ? mock.createWorkerReview
  : http.createWorkerReview;
export const listMyWorkerReviews: EmployerReviewService["listMyWorkerReviews"] = USE_MOCKS
  ? mock.listMyWorkerReviews
  : http.listMyWorkerReviews;
