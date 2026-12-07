import { store, wait } from "../helpers";
import type { NotificationService } from "./types";

export const reportListing: NotificationService["reportListing"] = async (id, reason, details) => {
  store.notifications.unshift({
    id: `note-${Date.now()}`,
    title: "Report received",
    message: `Your report for ${id} was received: ${reason}${details ? ` (${details})` : ""}`,
    read: false,
    createdAt: new Date().toISOString(),
    href: "/seeker/notifications",
  });
  return wait(true);
};

export const listNotifications: NotificationService["listNotifications"] = async () =>
  wait(store.notifications);

export const getUnreadCount: NotificationService["getUnreadCount"] = async () =>
  wait(store.notifications.filter((item) => !item.read).length);

export const markRead: NotificationService["markRead"] = async (id) => {
  const note = store.notifications.find((item) => item.id === id);
  if (note) note.read = true;
  return wait(note);
};

export const getNotificationPreferences: NotificationService["getNotificationPreferences"] =
  async () => wait(store.preferences);

export const updateNotificationPreferences: NotificationService["updateNotificationPreferences"] =
  async (input) => {
    store.preferences = input;
    return wait(store.preferences);
  };
