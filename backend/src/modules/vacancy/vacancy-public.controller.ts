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
  employerIdParamSchema,
  publicVacancyQuerySchema,
  skillQuerySchema,
  vacancyLookupParamSchema,
} from "./vacancy.schemas.js";

/** Returns the signed-in user's id or null when there is no session. */
function viewerId(req: { auth?: { user: { id: string } } }): string | null {
  return req.auth?.user.id ?? null;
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
    { limit: query.limit, cursor: query.cursor, viewerId: viewerId(req) },
  );
  res.status(200).json(result);
};

/** Returns a live vacancy by id or slug. */
export const getPublicVacancy: RequestHandler = async (req, res) => {
  const params = parse(vacancyLookupParamSchema, req.params);
  res.status(200).json(await getPublicVacancyService(params.idOrSlug, viewerId(req)));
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
