import type { Request, RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import {
  listApplicants as listApplicantsService,
  getApplicant as getApplicantService,
  moveApplication as moveApplicationService,
} from "./applicants.service.js";
import {
  scheduleInterview as scheduleInterviewService,
  markInterviewCompleted as markInterviewCompletedService,
} from "./interviews.service.js";
import { makeOffer as makeOfferService } from "./offers.service.js";
import { confirmPlacementAsEmployer as confirmPlacement } from "./placements.service.js";
import { listPlacements as listPlacementsService } from "./placements-list.service.js";
import { type ApplicantListKind, listApplicantsWith } from "./applicant-lists.service.js";
import { UnauthenticatedError, ValidationError } from "../../lib/errors.js";
import {
  employerApplicantQuerySchema,
  interviewSchema,
  moveApplicationSchema,
  offerSchema,
} from "./applicants.schemas.js";

/** Returns the signed-in user's id or throws an auth error. */
function authUserId(req: Request): string {
  if (!req.auth) {
    throw new UnauthenticatedError();
  }
  return req.auth.user.id;
}

/** Validates a request body against a Zod schema, converting failures to a 422. */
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

/** Validates a request query against a Zod schema, converting failures to a 422. */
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

/** Lists applicants to the employer's vacancies with stage filters. */
export const listApplicants: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const query = parseQuery(employerApplicantQuerySchema, req.query);
  const page = await listApplicantsService(userId, query);
  res.status(200).json(page);
};

/** Returns one applicant, scoped to the employer's vacancies. */
export const getApplicant: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await getApplicantService(userId, String(req.params.id));
  res.status(200).json(result);
};

/** Moves an application to another status with an optional private note. */
export const moveApplication: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(moveApplicationSchema, req.body);
  const result = await moveApplicationService(userId, String(req.params.id), input);
  res.status(200).json(result);
};

/** Schedules or reschedules an interview for an applicant. */
export const scheduleInterview: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(interviewSchema, req.body);
  await scheduleInterviewService(userId, String(req.params.id), input);
  res.status(200).json(await getApplicantService(userId, String(req.params.id)));
};

/** Marks a scheduled interview as completed. */
export const markInterviewCompleted: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  await markInterviewCompletedService(userId, String(req.params.id));
  res.status(200).json(await getApplicantService(userId, String(req.params.id)));
};

/** Makes a job offer to an applicant. */
export const makeOffer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(offerSchema, req.body);
  await makeOfferService(userId, String(req.params.id), input);
  res.status(200).json(await getApplicantService(userId, String(req.params.id)));
};

/** Lists applicants with an interview or an offer, in the applicant shape, paged. */
export function makeListApplicantsWith(kind: ApplicantListKind): RequestHandler {
  return async (req, res) => {
    const query = parseQuery(employerApplicantQuerySchema, req.query);
    res.status(200).json(await listApplicantsWith(authUserId(req), kind, query));
  };
}

/** Confirms the employer side of a placement. */
export const confirmPlacementAsEmployer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await confirmPlacement(userId, String(req.params.id));
  res.status(200).json(result);
};

/** Lists the employer's placements with both confirmation flags. */
export const listPlacements: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const query = parseQuery(employerApplicantQuerySchema, req.query);
  const result = await listPlacementsService(userId, {
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};
