import { z } from "zod";

/** Body for creating a review; the employer is derived from the placement server-side. */
export const createReviewSchema = z.object({
  placementId: z.string().min(1, "Provide a placement id."),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  comment: z
    .string()
    .trim()
    .min(10, "Comment must be at least 10 characters.")
    .max(1000, "Comment must be no more than 1,000 characters."),
});

/** Parsed review creation body. */
export type CreateReviewInput = z.infer<typeof createReviewSchema>;

/** Body for an employer's review of a worker: adds the worker's skills or job performance. */
export const createWorkerReviewSchema = createReviewSchema.extend({
  performance: z
    .string()
    .trim()
    .min(1, "Describe the worker's skills or job performance.")
    .max(1000, "Performance must be no more than 1,000 characters."),
});

/** Parsed worker review creation body. */
export type CreateWorkerReviewInput = z.infer<typeof createWorkerReviewSchema>;
