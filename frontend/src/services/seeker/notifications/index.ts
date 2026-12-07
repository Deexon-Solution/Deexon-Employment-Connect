import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { NotificationService } from "./types";

export type * from "./types";

export const reportListing: NotificationService["reportListing"] = USE_MOCKS
  ? mock.reportListing
  : http.reportListing;
export const listNotifications: NotificationService["listNotifications"] = USE_MOCKS
  ? mock.listNotifications
  : http.listNotifications;
export const getUnreadCount: NotificationService["getUnreadCount"] = USE_MOCKS
  ? mock.getUnreadCount
  : http.getUnreadCount;
export const markRead: NotificationService["markRead"] = USE_MOCKS ? mock.markRead : http.markRead;
export const getNotificationPreferences: NotificationService["getNotificationPreferences"] =
  USE_MOCKS ? mock.getNotificationPreferences : http.getNotificationPreferences;
export const updateNotificationPreferences: NotificationService["updateNotificationPreferences"] =
  USE_MOCKS ? mock.updateNotificationPreferences : http.updateNotificationPreferences;
