import { NotFoundError } from "@/lib/errors";
import { workerReviewInputSchema } from "@/schemas/employer";
import { wait } from "@/services/seeker/helpers";
import type { WorkerReview } from "@/types";
import { hasPlacement, placementSnapshot } from "../applicants/placements";
import { applicationsFor } from "../applicants/store";
import { validate } from "../helpers";
import { requireEmployer } from "../profile/store";
import type { EmployerReviewService } from "./types";

const workerReviews = new Map<string, { employerId: string; review: WorkerReview }>();

export const listReviewablePlacements: EmployerReviewService["listReviewablePlacements"] =
  async () => {
    const placements = applicationsFor(requireEmployer().id)
      .filter(hasPlacement)
      .filter(({ placement }) => placement.confirmed && !workerReviews.has(placement.id));
    return wait(placements.map(placementSnapshot));
  };

export const createWorkerReview: EmployerReviewService["createWorkerReview"] = async (input) => {
  const { id } = requireEmployer();
  const fields = validate(workerReviewInputSchema, input);
  const application = applicationsFor(id)
    .filter(hasPlacement)
    .find(({ placement }) => placement.id === fields.placementId);
  if (!application) {
    throw new NotFoundError("Placement not found.");
  }
  if (!application.placement.confirmed) {
    throw new Error("Both sides must confirm the placement before you can review the worker.");
  }
  if (workerReviews.has(fields.placementId)) {
    throw new Error("You already reviewed this placement.");
  }

  const review: WorkerReview = {
    ...fields,
    id: `worker-review-${crypto.randomUUID()}`,
    seekerProfileId: placementSnapshot(application).seeker.profileId,
    status: "VISIBLE",
    createdAt: new Date().toISOString(),
  };
  workerReviews.set(review.placementId, { employerId: id, review });
  return wait({ ...review });
};

export const listMyWorkerReviews: EmployerReviewService["listMyWorkerReviews"] = async () => {
  const { id } = requireEmployer();
  return wait(
    Array.from(workerReviews.values())
      .filter(({ employerId }) => employerId === id)
      .reverse()
      .map(({ review }) => ({ ...review })),
  );
};
