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

function authUserId(req: Request): string {
  if (!req.auth) {
    throw new UnauthenticatedError();
  }
  return req.auth.user.id;
}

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

function toDetails(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "body";
    (details[key] ??= []).push(issue.message);
  }
  return details;
}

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

export const getApplication: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await getApplicationService(userId, String(req.params.id));
  res.status(200).json(result);
};

export const withdraw: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await withdrawApplicationService(userId, String(req.params.id));
  res.status(200).json(result);
};

export const acceptOffer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await acceptOfferService(userId, String(req.params.id));
  res.status(200).json(result);
};

export const declineOffer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await declineOfferService(userId, String(req.params.id));
  res.status(200).json(result);
};

export const confirmPlacement: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await confirmPlacementService(userId, String(req.params.id));
  res.status(200).json(result);
};
