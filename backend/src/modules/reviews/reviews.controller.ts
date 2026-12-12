import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import type { ReviewAuthorSide } from "../../generated/prisma/enums.js";
import { ValidationError } from "../../lib/errors.js";
import {
  createReview as createReviewService,
  listMyReviews as listMyReviewsService,
} from "./reviews.service.js";
import { listReviewablePlacements as listReviewablePlacementsService } from "./reviewable.service.js";
import { listEmployerReviews as listEmployerReviewsService } from "./employer-reviews.service.js";
import { createReviewSchema } from "./reviews.schemas.js";

type Auth = { auth?: { user: { id: string } } };

/** Returns the signed-in user's id or a validation error when unauthenticated. */
function authUserId(req: Auth): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

/** Validates a request body against a Zod schema, converting failures to a 422. */
function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      const details: Record<string, string[]> = {};
      for (const issue of error.issues) {
        const key = issue.path.length ? issue.path.map(String).join(".") : "body";
        (details[key] ??= []).push(issue.message);
      }
      throw new ValidationError("The request is invalid.", details);
    }
    throw error;
  }
}

/** Lists confirmed placements the signed-in user can review for the given author side. */
export function makeListReviewablePlacements(authorSide: ReviewAuthorSide): RequestHandler {
  return async (req, res) => {
    const items = await listReviewablePlacementsService(authUserId(req), authorSide);
    res.status(200).json({ items });
  };
}

/** Creates a review for a confirmed placement; the employer is derived from the placement. */
export function makeCreateReview(authorSide: ReviewAuthorSide): RequestHandler {
  return async (req, res) => {
    const input = parseBody(createReviewSchema, req.body);
    const review = await createReviewService(authUserId(req), authorSide, input);
    res.status(201).json(review);
  };
}

/** Lists the reviews written by the signed-in user for the given author side. */
export function makeListMyReviews(authorSide: ReviewAuthorSide): RequestHandler {
  return async (req, res) => {
    const items = await listMyReviewsService(authUserId(req), authorSide);
    res.status(200).json({ items });
  };
}

/** Lists visible reviews for a public employer, with average rating and count. */
export const listEmployerReviews: RequestHandler = async (req, res) => {
  const { items, averageRating, reviewCount } = await listEmployerReviewsService(
    String(req.params.id),
  );
  res.status(200).json({ items, averageRating, reviewCount });
};
