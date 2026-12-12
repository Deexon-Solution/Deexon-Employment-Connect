import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { NotificationService } from "./types";

export type * from "./types";

const USE_API = apiFor("seeker");
export const reportListing: NotificationService["reportListing"] = USE_API
  ? http.reportListing
  : mock.reportListing;
export const listNotifications: NotificationService["listNotifications"] = USE_API
  ? http.listNotifications
  : mock.listNotifications;
export const getUnreadCount: NotificationService["getUnreadCount"] = USE_API
  ? http.getUnreadCount
  : mock.getUnreadCount;
export const markRead: NotificationService["markRead"] = USE_API ? http.markRead : mock.markRead;
export const getNotificationPreferences: NotificationService["getNotificationPreferences"] = USE_API
  ? http.getNotificationPreferences
  : mock.getNotificationPreferences;
export const updateNotificationPreferences: NotificationService["updateNotificationPreferences"] =
  USE_API ? http.updateNotificationPreferences : mock.updateNotificationPreferences;
