import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import { listMatches as listMatchesService } from "./seeker-matches.service.js";
import {
  listSavedVacancies as listSavedVacanciesService,
  listSavedVacancyIds as listSavedVacancyIdsService,
  saveVacancy as saveVacancyService,
  unsaveVacancy as unsaveVacancyService,
} from "./seeker-saved-jobs.service.js";
import {
  matchesQuerySchema,
  savedVacanciesQuerySchema,
  savedVacancyParamSchema,
} from "./seeker.schemas.js";

/** Returns the signed-in user's id or a validation error when unauthenticated. */
function authUserId(req: { auth?: { user: { id: string } } }): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

/** Validates a request part against a Zod schema, converting failures to a 422. */
function parse<T>(schema: ZodType<T>, input: unknown): T {
  try {
    return schema.parse(input);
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

/** Lists the seeker's saved vacancies with public search filters. */
export const listSavedVacancies: RequestHandler = async (req, res) => {
  const query = parse(savedVacanciesQuerySchema, req.query);
  res.status(200).json(
    await listSavedVacanciesService(authUserId(req), query, {
      limit: query.limit,
      cursor: query.cursor,
    }),
  );
};

/** Returns the seeker's saved vacancy ids for cache priming. */
export const listSavedVacancyIds: RequestHandler = async (req, res) => {
  res.status(200).json(await listSavedVacancyIdsService(authUserId(req)));
};

/** Saves a live vacancy for the signed-in seeker. */
export const saveVacancy: RequestHandler = async (req, res) => {
  const params = parse(savedVacancyParamSchema, req.params);
  res.status(200).json(await saveVacancyService(authUserId(req), params.vacancyId));
};

/** Removes a vacancy from the signed-in seeker's saved list. */
export const unsaveVacancy: RequestHandler = async (req, res) => {
  const params = parse(savedVacancyParamSchema, req.params);
  res.status(200).json(await unsaveVacancyService(authUserId(req), params.vacancyId));
};

/** Lists scored vacancy matches for the signed-in seeker. */
export const listMatches: RequestHandler = async (req, res) => {
  const query = parse(matchesQuerySchema, req.query);
  res.status(200).json(
    await listMatchesService(authUserId(req), query, {
      limit: query.limit,
      cursor: query.cursor,
      showAll: query.showAll ?? false,
    }),
  );
};
