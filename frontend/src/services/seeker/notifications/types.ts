import type { Notification, NotificationPreference } from "@/types";

export type NotificationService = {
  reportListing: (id: string, reason: string, details?: string) => Promise<boolean>;
  listNotifications: () => Promise<Notification[]>;
  getUnreadCount: () => Promise<number>;
  markRead: (id: string) => Promise<Notification | undefined>;
  getNotificationPreferences: () => Promise<NotificationPreference[]>;
  updateNotificationPreferences: (
    input: NotificationPreference[],
  ) => Promise<NotificationPreference[]>;
};
