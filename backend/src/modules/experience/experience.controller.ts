import type { RequestHandler } from "express";

import { ValidationError } from "../../lib/errors.js";
import type { ExperienceEntryInput } from "./experience.schemas.js";
import {
  addExperience as addExperienceService,
  listExperience as listExperienceService,
  removeExperience as removeExperienceService,
  updateExperience as updateExperienceService,
} from "./experience.service.js";

/** Returns the signed-in user's id or a validation error when unauthenticated. */
function authUserId(req: { auth?: { user: { id: string } } }): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

/** Lists the signed-in seeker's experience history. */
export const listExperience: RequestHandler = async (req, res) => {
  res.status(200).json(await listExperienceService(authUserId(req)));
};

/** Adds an experience entry. */
export const addExperience: RequestHandler = async (req, res) => {
  const entry = await addExperienceService(authUserId(req), req.body as ExperienceEntryInput);
  res.status(201).json(entry);
};

/** Replaces an experience entry. */
export const updateExperience: RequestHandler = async (req, res) => {
  const entry = await updateExperienceService(
    authUserId(req),
    String(req.params["id"]),
    req.body as ExperienceEntryInput,
  );
  res.status(200).json(entry);
};

/** Deletes an experience entry and its documents. */
export const removeExperience: RequestHandler = async (req, res) => {
  await removeExperienceService(authUserId(req), String(req.params["id"]));
  res.status(204).end();
};
