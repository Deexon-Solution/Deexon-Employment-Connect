import type { EmployerPlacement, WorkerReview, WorkerReviewInput } from "@/types";

export type EmployerReviewService = {
  listReviewablePlacements: () => Promise<EmployerPlacement[]>;
  createWorkerReview: (input: WorkerReviewInput) => Promise<WorkerReview>;
  listMyWorkerReviews: () => Promise<WorkerReview[]>;
};
