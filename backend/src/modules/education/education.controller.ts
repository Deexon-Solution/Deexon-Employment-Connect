import type { RequestHandler } from "express";

import { ValidationError } from "../../lib/errors.js";
import type { EducationEntryInput } from "./education.schemas.js";
import {
  addEducation as addEducationService,
  listEducation as listEducationService,
  removeEducation as removeEducationService,
  updateEducation as updateEducationService,
} from "./education.service.js";

/** Returns the signed-in user's id or a validation error when unauthenticated. */
function authUserId(req: { auth?: { user: { id: string } } }): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
}

/** Lists the signed-in seeker's education history. */
export const listEducation: RequestHandler = async (req, res) => {
  res.status(200).json(await listEducationService(authUserId(req)));
};

/** Adds an education entry. */
export const addEducation: RequestHandler = async (req, res) => {
  const entry = await addEducationService(authUserId(req), req.body as EducationEntryInput);
  res.status(201).json(entry);
};

/** Replaces an education entry. */
export const updateEducation: RequestHandler = async (req, res) => {
  const entry = await updateEducationService(
    authUserId(req),
    String(req.params["id"]),
    req.body as EducationEntryInput,
  );
  res.status(200).json(entry);
};

/** Deletes an education entry and its documents. */
export const removeEducation: RequestHandler = async (req, res) => {
  await removeEducationService(authUserId(req), String(req.params["id"]));
  res.status(204).end();
};
