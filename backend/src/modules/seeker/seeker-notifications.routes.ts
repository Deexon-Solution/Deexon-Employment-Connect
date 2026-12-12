import { Router } from "express";

import { requireAuth } from "../../middleware/auth.js";
import {
  getUnreadCount,
  listNotifications,
  listPreferences,
  markAllNotificationsRead,
  markNotificationRead,
  updatePreferences,
} from "./seeker-notifications.controller.js";

/** Router for the signed-in user's notifications, scoped to the active role. */
export const notificationsRouter = Router();

notificationsRouter.use(requireAuth);
notificationsRouter.get("/", listNotifications);
notificationsRouter.get("/unread-count", getUnreadCount);
notificationsRouter.post("/read-all", markAllNotificationsRead);
notificationsRouter.patch("/:id", markNotificationRead);

/** Router for the signed-in user's notification preferences. */
export const notificationPreferencesRouter = Router();

notificationPreferencesRouter.use(requireAuth);
notificationPreferencesRouter.get("/", listPreferences);
notificationPreferencesRouter.patch("/", updatePreferences);
