import type { Request, RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import {
  apply as applyService,
  acceptOffer as acceptOfferService,
  declineOffer as declineOfferService,
  confirmPlacement as confirmPlacementService,
  getApplication as getApplicationService,
  listApplications as listApplicationsService,
  withdrawApplication as withdrawApplicationService,
} from "./application.service.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { UnauthenticatedError, ValidationError } from "../../lib/errors.js";
import { applySchema, applicationQuerySchema } from "./application.schemas.js";

/** Returns the signed-in user's id or throws an auth error. */
function authUserId(req: Request): string {
  if (!req.auth) {
    throw new UnauthenticatedError();
  }
  return req.auth.user.id;
}

/** Validates the request body against a Zod schema, converting failures to a 422. */
function parseBody<T>(schema: ZodType<T>, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError("The request is invalid.", toDetails(error));
    }
    throw error;
  }
}

/** Validates the request query against a Zod schema, converting failures to a 422. */
function parseQuery<T>(schema: ZodType<T>, query: unknown): T {
  try {
    return schema.parse(query);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError("The request is invalid.", toDetails(error));
    }
    throw error;
  }
}

/** Converts Zod issues into the shared field-keyed details object. */
function toDetails(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "body";
    (details[key] ??= []).push(issue.message);
  }
  return details;
}

/** Applies the signed-in seeker to a vacancy. */
export const apply: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const user = req.auth!.user;
  const input = parseBody(applySchema, req.body);
  const result = await applyService(userId, {
    ...input,
    emailVerifiedAt: user.emailVerifiedAt,
    employerIds: user.ownedEmployers.map((employer) => employer.id),
  });
  res.status(201).json(result);
};

/** Lists the signed-in seeker's applications with pagination. */
export const listApplications: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const query = parseQuery(applicationQuerySchema, req.query);
  const result = await listApplicationsService(userId, {
    status: query.status,
    limit: query.limit,
    cursor: query.cursor,
  });
  const page = paginate(result, query.limit, decodeCursor(query.cursor));
  res.status(200).json(page);
};

/** Returns one of the signed-in seeker's applications. */
export const getApplication: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await getApplicationService(userId, String(req.params.id));
  res.status(200).json(result);
};

/** Withdraws one of the signed-in seeker's applications. */
export const withdraw: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await withdrawApplicationService(userId, String(req.params.id));
  res.status(200).json(result);
};

/** Accepts an offer and creates the pending placement. */
export const acceptOffer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await acceptOfferService(userId, String(req.params.id));
  res.status(200).json(result);
};

/** Declines an offer. */
export const declineOffer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await declineOfferService(userId, String(req.params.id));
  res.status(200).json(result);
};

/** Confirms the seeker started work on a placement. */
export const confirmPlacement: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await confirmPlacementService(userId, String(req.params.id));
  res.status(200).json(result);
};
