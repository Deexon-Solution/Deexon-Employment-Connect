import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  reportListing as reportListingService,
  reportReview as reportReviewService,
} from "./reports.service.js";
import { reportItemSchema } from "./reports.schemas.js";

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

/** Reports a review for moderation. */
export const reportReview: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(reportItemSchema, req.body);
  const report = await reportReviewService(userId, String(req.params.reviewId), input);
  res.status(201).json(report);
};

/** Reports a listing for moderation. */
export const reportListing: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(reportItemSchema, req.body);
  const report = await reportListingService(userId, String(req.params.jobId), input);
  res.status(201).json(report);
};
