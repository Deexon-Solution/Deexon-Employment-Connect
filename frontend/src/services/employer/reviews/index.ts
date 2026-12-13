import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerReviewService } from "./types";

export type * from "./types";

const USE_API = apiFor("employer");
export const listReviewablePlacements: EmployerReviewService["listReviewablePlacements"] = USE_API
  ? http.listReviewablePlacements
  : mock.listReviewablePlacements;
export const createWorkerReview: EmployerReviewService["createWorkerReview"] = USE_API
  ? http.createWorkerReview
  : mock.createWorkerReview;
export const listMyWorkerReviews: EmployerReviewService["listMyWorkerReviews"] = USE_API
  ? http.listMyWorkerReviews
  : mock.listMyWorkerReviews;
