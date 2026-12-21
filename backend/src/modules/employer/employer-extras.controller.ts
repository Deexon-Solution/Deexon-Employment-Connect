import type { Request, RequestHandler } from "express";
import { z } from "zod";

import { UnauthenticatedError, ValidationError } from "../../lib/errors.js";
import { getEmployerDashboard } from "./employer-dashboard.service.js";
import {
  listEmployerPreferences,
  updateEmployerPreferences,
} from "./employer-notifications.service.js";

/** The body of a notification settings save: one on-off choice per event. */
const preferenceChoicesSchema = z.array(
  z.object({ event: z.string().min(1), enabled: z.boolean() }),
);

/** Returns the signed-in user's ID, or 401. */
function authUserId(req: Request): string {
  if (!req.auth) {
    throw new UnauthenticatedError();
  }
  return req.auth.user.id;
}

/** Returns the employer dashboard counts and attention list. */
export const getDashboard: RequestHandler = async (req, res) => {
  res.status(200).json(await getEmployerDashboard(authUserId(req)));
};

/** Returns the employer's notification preferences. */
export const getNotificationPreferences: RequestHandler = async (req, res) => {
  res.status(200).json(await listEmployerPreferences(authUserId(req)));
};

/** Saves the employer's notification choices and returns the full list. */
export const putNotificationPreferences: RequestHandler = async (req, res) => {
  const parsed = preferenceChoicesSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new ValidationError("The request is invalid.", {
      body: ["Send one { event, enabled } choice for each preference."],
    });
  }
  res.status(200).json(await updateEmployerPreferences(authUserId(req), parsed.data));
};
