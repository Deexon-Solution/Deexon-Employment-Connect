import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import { moderateVacancy, reviewEmployerVerification } from "./dev.service.js";
import {
  devEmployerVerificationSchema,
  devIdParamSchema,
  devVacancyModerationSchema,
} from "./dev.schemas.js";

function parse<T>(schema: ZodType<T>, input: unknown): T {
  try {
    return schema.parse(input);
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

export const reviewEmployer: RequestHandler = async (req, res) => {
  const params = parse(devIdParamSchema, req.params);
  const body = parse(devEmployerVerificationSchema, req.body);
  res.status(200).json(await reviewEmployerVerification(params.id, body));
};

export const moderateJob: RequestHandler = async (req, res) => {
  const params = parse(devIdParamSchema, req.params);
  const body = parse(devVacancyModerationSchema, req.body);
  res.status(200).json(await moderateVacancy(params.id, body));
};
