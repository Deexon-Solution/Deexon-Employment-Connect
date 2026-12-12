import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ZodError } from "zod";

import type { ActiveRole } from "../../generated/prisma/enums.js";
import { ValidationError } from "../../lib/errors.js";
import {
  getUnreadCount as getUnreadCountService,
  listNotifications as listNotificationsService,
  listPreferences as listPreferencesService,
  markAllNotificationsRead as markAllNotificationsReadService,
  markNotificationRead as markNotificationReadService,
  updatePreferences as updatePreferencesService,
} from "./seeker-notifications.service.js";
import {
  notificationListQuerySchema,
  notificationParamSchema,
  notificationPreferencePatchSchema,
  notificationReadSchema,
} from "./seeker.schemas.js";

type Auth = { auth?: { user: { id: string }; activeRole: ActiveRole } };

/** Returns the signed-in user and active role, or a validation error when unauthenticated. */
function authContext(req: Auth): { userId: string; role: ActiveRole } {
  if (!req.auth) {
    throw new ValidationError("Sign in to continue.", { session: ["Sign in to continue."] });
  }
  return { userId: req.auth.user.id, role: req.auth.activeRole };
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

/** Lists notifications for the signed-in user's active role. */
export const listNotifications: RequestHandler = async (req, res) => {
  const { userId, role } = authContext(req);
  const query = parse(notificationListQuerySchema, req.query);
  res
    .status(200)
    .json(
      await listNotificationsService(userId, role, { limit: query.limit, cursor: query.cursor }),
    );
};

/** Returns the active role's unread count. */
export const getUnreadCount: RequestHandler = async (req, res) => {
  const { userId, role } = authContext(req);
  res.status(200).json(await getUnreadCountService(userId, role));
};

/** Marks one notification as read. */
export const markNotificationRead: RequestHandler = async (req, res) => {
  const { userId, role } = authContext(req);
  const params = parse(notificationParamSchema, req.params);
  parse(notificationReadSchema, req.body);
  res.status(200).json(await markNotificationReadService(userId, role, params.id));
};

/** Marks every notification for the active role as read. */
export const markAllNotificationsRead: RequestHandler = async (req, res) => {
  const { userId, role } = authContext(req);
  res.status(200).json(await markAllNotificationsReadService(userId, role));
};

/** Lists notification preferences for the signed-in user. */
export const listPreferences: RequestHandler = async (req, res) => {
  res.status(200).json(await listPreferencesService(authContext(req).userId));
};

/** Updates known notification preferences, ignoring locked rows. */
export const updatePreferences: RequestHandler = async (req, res) => {
  const body = parse(notificationPreferencePatchSchema, req.body);
  res.status(200).json(await updatePreferencesService(authContext(req).userId, body.preferences));
};
