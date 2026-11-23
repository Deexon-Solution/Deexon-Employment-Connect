import { store, wait } from "./helpers";
import type { NotificationPreference } from "@/types";

export async function reportListing(id: string, reason: string) { store.notifications.unshift({ id: `note-${Date.now()}`, title: "Report received", message: `Your report for ${id} was received: ${reason}`, read: false, createdAt: new Date().toISOString(), href: "/seeker/notifications" }); return wait(true); }
export async function listNotifications() { return wait(store.notifications); }
export async function getUnreadCount() { return wait(store.notifications.filter((item) => !item.read).length); }
export async function markRead(id: string) { const note = store.notifications.find((item) => item.id === id); if (note) note.read = true; return wait(note); }
export async function getNotificationPreferences() { return wait(store.preferences); }
export async function updateNotificationPreferences(input: NotificationPreference[]) { store.preferences = input; return wait(store.preferences); }
