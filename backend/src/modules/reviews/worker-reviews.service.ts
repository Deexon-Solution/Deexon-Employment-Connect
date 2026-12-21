import { NotFoundError } from "../../lib/errors.js";
import { decodeCursor, paginate, type Page } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import type { CreateWorkerReviewInput } from "./reviews.schemas.js";
import { createReview } from "./reviews.service.js";

const NOT_RECORDED = "Not recorded.";

/** An employer's review of a worker, as the employer screens expect it. */
export type WorkerReviewOutput = {
  id: string;
  placementId: string;
  seekerProfileId: string;
  rating: number;
  comment: string;
  performance: string;
  status: string;
  createdAt: string;
};

/** Loads the worker's profile through the placement, so the client never sends a worker ID. */
const workerInclude = {
  placement: {
    include: {
      offer: {
        include: { application: { include: { seeker: { include: { seekerProfile: true } } } } },
      },
    },
  },
} as const;

type WorkerReviewRow = Awaited<
  ReturnType<typeof prisma.review.findMany<{ include: typeof workerInclude }>>
>[number];

/** Serializes a stored worker review row with the worker's profile ID. */
function serializeWorkerReview(row: WorkerReviewRow): WorkerReviewOutput {
  return {
    id: row.id,
    placementId: row.placementId,
    seekerProfileId: row.placement.offer.application.seeker.seekerProfile?.id ?? "",
    rating: row.rating,
    comment: row.comment,
    // Reviews written before the performance field existed have none stored.
    performance: row.performance ?? NOT_RECORDED,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

/**
 * Creates the employer's review of the worker on a confirmed placement.
 * @throws ConflictError when the placement is not confirmed or was already reviewed.
 */
export async function createWorkerReview(
  userId: string,
  input: CreateWorkerReviewInput,
): Promise<WorkerReviewOutput> {
  const created = await createReview(userId, "EMPLOYER", input);
  const row = await prisma.review.findUnique({ where: { id: created.id }, include: workerInclude });
  if (!row) {
    throw new NotFoundError("Review not found.");
  }
  return serializeWorkerReview(row);
}

/** Lists the employer's worker reviews, newest first, paged. */
export async function listWorkerReviews(
  userId: string,
  input: { limit: number; cursor?: string | null },
): Promise<Page<WorkerReviewOutput>> {
  const rows = await prisma.review.findMany({
    where: { reviewerId: userId, authorSide: "EMPLOYER" },
    include: workerInclude,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });
  return paginate(rows.map(serializeWorkerReview), input.limit, decodeCursor(input.cursor));
}
