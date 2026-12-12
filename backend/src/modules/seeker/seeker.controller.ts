import type { RequestHandler } from "express";
import { ZodError } from "zod";

import { ValidationError } from "../../lib/errors.js";
import { seekerProfilePatchSchema } from "./seeker.schemas.js";
import {
  getProfileCompleteness as getProfileCompletenessService,
  getSeekerProfile as getSeekerProfileService,
  updateSeekerProfile as updateSeekerProfileService,
} from "./seeker-profile.service.js";

/** Returns the signed-in user's id or a validation error when unauthenticated. */
function authUserId(req: { auth?: { user: { id: string } } }): string {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return req.auth.user.id;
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

/** Returns the signed-in seeker's profile. */
export const getSeekerProfile: RequestHandler = async (req, res) => {
  res.status(200).json(await getSeekerProfileService(authUserId(req)));
};

/** Returns the signed-in seeker's completeness score and remaining gaps. */
export const getProfileCompleteness: RequestHandler = async (req, res) => {
  res.status(200).json(await getProfileCompletenessService(authUserId(req)));
};

/** Applies a partial profile update, rejecting stale optimistic-concurrency versions. */
export const updateSeekerProfile: RequestHandler = async (req, res) => {
  try {
    const patch = seekerProfilePatchSchema.parse(req.body);
    res.status(200).json(await updateSeekerProfileService(authUserId(req), patch));
  } catch (error) {
    if (error instanceof ZodError) {
      throw new ValidationError("The request is invalid.", toDetails(error));
    }
    throw error;
  }
};
