import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import {
  getPublicEmployer as getPublicEmployerService,
  getPublicVacancy as getPublicVacancyService,
  listCategories as listCategoriesService,
  listSkills as listSkillsService,
} from "./public-vacancy-detail.service.js";
import { listPublicVacancies as listPublicVacanciesService } from "./public-vacancy-list.service.js";
import {
  closeVacancy as closeVacancyService,
  createVacancy as createVacancyService,
  duplicateVacancy as duplicateVacancyService,
  updateVacancy as updateVacancyService,
} from "./vacancy-edit.service.js";
import {
  getMyVacancy as getMyVacancyService,
  listMyVacancies as listMyVacanciesService,
} from "./vacancy-list.service.js";
import { submitVacancy as submitVacancyService } from "./vacancy-submit.service.js";
import {
  employerIdParamSchema,
  publicVacancyQuerySchema,
  skillQuerySchema,
  vacancyDraftInputSchema,
  vacancyIdParamSchema,
  vacancyLookupParamSchema,
  vacancyQuerySchema,
} from "./vacancy.schemas.js";
import type { VacancyDraftBody } from "./vacancy-types.js";

/** Returns the signed-in user's id or a validation error when unauthenticated. */
function authUserId(req: { auth?: { user: { id: string } } }): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

/** Validates any request part against a Zod schema, converting failures to a 422. */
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

/** Converts Zod issues into the shared field-keyed details object. */
function toDetails(error: ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "body";
    (details[key] ??= []).push(issue.message);
  }
  return details;
}

/** Lists the signed-in employer's vacancies with an optional status filter. */
export const listMyVacancies: RequestHandler = async (req, res) => {
  const query = parse(vacancyQuerySchema, req.query);
  const result = await listMyVacanciesService(authUserId(req), {
    status: query.status,
    limit: query.limit,
    cursor: query.cursor,
  });
  res.status(200).json(result);
};

/** Returns one of the signed-in employer's vacancies. */
export const getMyVacancy: RequestHandler = async (req, res) => {
  const params = parse(vacancyIdParamSchema, req.params);
  res.status(200).json(await getMyVacancyService(authUserId(req), params.id));
};

/** Creates a draft vacancy for the signed-in employer. */
export const createVacancy: RequestHandler = async (req, res) => {
  const body = parse(vacancyDraftInputSchema, req.body) as VacancyDraftBody;
  res.status(201).json(await createVacancyService(authUserId(req), body));
};

/** Merges supplied fields into an editable draft vacancy. */
export const updateVacancy: RequestHandler = async (req, res) => {
  const params = parse(vacancyIdParamSchema, req.params);
  const body = parse(vacancyDraftInputSchema, req.body) as VacancyDraftBody;
  res.status(200).json(await updateVacancyService(authUserId(req), params.id, body));
};

/** Submits a draft vacancy for moderation. */
export const submitVacancy: RequestHandler = async (req, res) => {
  const params = parse(vacancyIdParamSchema, req.params);
  res.status(200).json(await submitVacancyService(authUserId(req), params.id));
};

/** Closes a live vacancy. */
export const closeVacancy: RequestHandler = async (req, res) => {
  const params = parse(vacancyIdParamSchema, req.params);
  res.status(200).json(await closeVacancyService(authUserId(req), params.id));
};

/** Duplicates a vacancy into a new draft. */
export const duplicateVacancy: RequestHandler = async (req, res) => {
  const params = parse(vacancyIdParamSchema, req.params);
  res.status(200).json(await duplicateVacancyService(authUserId(req), params.id));
};

/** Lists live vacancies for guests and seeker views with optional filters. */
export const listPublicVacancies: RequestHandler = async (req, res) => {
  const query = parse(publicVacancyQuerySchema, req.query);
  const result = await listPublicVacanciesService(
    {
      search: query.search,
      category: query.category,
      location: query.location,
      jobType: query.jobType,
      skills: query.skills
        ?.split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      accommodationProvided: query.accommodationProvided,
      accommodationSharing: query.accommodationSharing,
      accommodationCost: query.accommodationCost,
      distance: query.distance,
      maxDistanceKm: query.maxDistanceKm,
    },
    { limit: query.limit, cursor: query.cursor, viewerId: req.auth?.user.id ?? null },
  );
  res.status(200).json(result);
};

/** Returns a live vacancy by id or slug. */
export const getPublicVacancy: RequestHandler = async (req, res) => {
  const params = parse(vacancyLookupParamSchema, req.params);
  res.status(200).json(await getPublicVacancyService(params.idOrSlug, req.auth?.user.id ?? null));
};

/** Returns a public employer profile. */
export const getPublicEmployer: RequestHandler = async (req, res) => {
  const params = parse(employerIdParamSchema, req.params);
  res.status(200).json(await getPublicEmployerService(params.id));
};

/** Lists job categories. */
export const listCategories: RequestHandler = async (_req, res) => {
  res.status(200).json(await listCategoriesService());
};

/** Searches skills by a prefix query with a bounded limit. */
export const listSkills: RequestHandler = async (req, res) => {
  const query = parse(skillQuerySchema, req.query);
  res.status(200).json(await listSkillsService(query.q ?? "", query.limit));
};
