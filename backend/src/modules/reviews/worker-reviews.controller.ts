import type { Request, RequestHandler } from "express";
import { z } from "zod";

import { UnauthenticatedError, ValidationError } from "../../lib/errors.js";
import { listReviewablePlacementsForEmployer } from "../employer/placements-list.service.js";
import { createWorkerReviewSchema } from "./reviews.schemas.js";
import { createWorkerReview, listWorkerReviews } from "./worker-reviews.service.js";

const pageQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().optional(),
});

/** Returns the signed-in user's ID, or 401. */
function authUserId(req: Request): string {
  if (!req.auth) {
    throw new UnauthenticatedError();
  }
  return req.auth.user.id;
}

/** Parses a body or query, turning failures into a field-keyed 422. */
function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (result.success) {
    return result.data;
  }
  const details: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "body";
    (details[key] ??= []).push(issue.message);
  }
  throw new ValidationError("The request is invalid.", details);
}

/** Lists confirmed placements the employer has not reviewed yet, paged. */
export const listReviewable: RequestHandler = async (req, res) => {
  const query = parse(pageQuerySchema, req.query);
  res.status(200).json(await listReviewablePlacementsForEmployer(authUserId(req), query));
};

/** Creates the employer's review of a worker. */
export const createReview: RequestHandler = async (req, res) => {
  const input = parse(createWorkerReviewSchema, req.body);
  res.status(201).json(await createWorkerReview(authUserId(req), input));
};

/** Lists the employer's worker reviews, paged. */
export const listReviews: RequestHandler = async (req, res) => {
  const query = parse(pageQuerySchema, req.query);
  res.status(200).json(await listWorkerReviews(authUserId(req), query));
};
