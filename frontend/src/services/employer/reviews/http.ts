import { apiRequest } from "@/lib/api";
import { employerPlacementSchema, workerReviewResponseSchema } from "@/schemas/employer";
import { employerPath, getEmployerPage } from "../http";
import type { EmployerReviewService } from "./types";

export const listReviewablePlacements: EmployerReviewService["listReviewablePlacements"] = () =>
  getEmployerPage(employerPath("reviews", "reviewable-placements"), employerPlacementSchema);

export const createWorkerReview: EmployerReviewService["createWorkerReview"] = (input) =>
  apiRequest(
    employerPath("reviews"),
    { method: "POST", body: JSON.stringify(input) },
    workerReviewResponseSchema,
  );

export const listMyWorkerReviews: EmployerReviewService["listMyWorkerReviews"] = () =>
  getEmployerPage(employerPath("reviews"), workerReviewResponseSchema);
