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
import {
  makeOffer as makeOfferService,
  listOffers as listOffersService,
} from "./offers.service.js";
import {
  confirmPlacementAsEmployer as confirmPlacementAsEmployerService,
  listPlacements as listPlacementsService,
} from "./placements.service.js";
import { UnauthenticatedError, ValidationError } from "../../lib/errors.js";
import {
  employerApplicantQuerySchema,
  interviewSchema,
  moveApplicationSchema,
  offerSchema,
} from "./applicants.schemas.js";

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

export const listApplicants: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const query = parseQuery(employerApplicantQuerySchema, req.query);
  const page = await listApplicantsService(userId, query);
  res.status(200).json(page);
};

export const getApplicant: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await getApplicantService(userId, String(req.params.id));
  res.status(200).json(result);
};

export const moveApplication: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(moveApplicationSchema, req.body);
  const result = await moveApplicationService(userId, String(req.params.id), input);
  res.status(200).json(result);
};

export const scheduleInterview: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(interviewSchema, req.body);
  const result = await scheduleInterviewService(userId, String(req.params.id), input);
  res.status(200).json(result);
};

export const markInterviewCompleted: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await markInterviewCompletedService(userId, String(req.params.id));
  res.status(200).json(result);
};

export const makeOffer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const input = parseBody(offerSchema, req.body);
  const result = await makeOfferService(userId, String(req.params.id), input);
  res.status(200).json(result);
};

export const listOffers: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const query = parseQuery(employerApplicantQuerySchema, req.query);
  const result = await listOffersService(userId, {
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};

export const confirmPlacementAsEmployer: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const result = await confirmPlacementAsEmployerService(userId, String(req.params.id));
  res.status(200).json(result);
};

export const listPlacements: RequestHandler = async (req, res) => {
  const userId = authUserId(req);
  const query = parseQuery(employerApplicantQuerySchema, req.query);
  const result = await listPlacementsService(userId, {
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};
