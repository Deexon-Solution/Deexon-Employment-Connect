import { apiRequest } from "@/lib/api";
import {
  notificationListResponseSchema,
  notificationPreferencesResponseSchema,
  reportResponseSchema,
  unreadCountResponseSchema,
} from "@/schemas/contracts";
import { notificationSchema } from "@/schemas/data";
import type { NotificationService } from "./types";

export const reportListing: NotificationService["reportListing"] = async (id, reason, details) => {
  await apiRequest(
    `/v1/vacancies/${encodeURIComponent(id)}/reports`,
    {
      method: "POST",
      body: JSON.stringify({ reason, details }),
    },
    reportResponseSchema,
  );
  return true;
};

export const listNotifications: NotificationService["listNotifications"] = async () => {
  const data = await apiRequest(
    "/v1/me/notifications?limit=100",
    undefined,
    notificationListResponseSchema,
  );
  return data.items;
};

export const getUnreadCount: NotificationService["getUnreadCount"] = async () => {
  const data = await apiRequest(
    "/v1/me/notifications/unread-count",
    undefined,
    unreadCountResponseSchema,
  );
  return data.count;
};

export const markRead: NotificationService["markRead"] = async (id) =>
  apiRequest(
    `/v1/me/notifications/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ read: true }),
    },
    notificationSchema,
  );

export const getNotificationPreferences: NotificationService["getNotificationPreferences"] =
  async () => {
    const data = await apiRequest(
      "/v1/me/notification-preferences",
      undefined,
      notificationPreferencesResponseSchema,
    );
    return data.items;
  };

export const updateNotificationPreferences: NotificationService["updateNotificationPreferences"] =
  async (input) => {
    const data = await apiRequest(
      "/v1/me/notification-preferences",
      {
        method: "PATCH",
        body: JSON.stringify({
          preferences: input.map(({ event, enabled }) => ({ event, enabled })),
        }),
      },
      notificationPreferencesResponseSchema,
    );
    return data.items;
  };
