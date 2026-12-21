import type { ActiveRole } from "../../generated/prisma/enums.js";
import { NotFoundError, ValidationError } from "../../lib/errors.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { PREFERENCE_DEFAULTS } from "./notification-preferences.js";

type NotificationRow = {
  id: string;
  title: string;
  message: string;
  href: string | null;
  readAt: Date | null;
  createdAt: Date;
};

/** Serializes a stored notification into the client contract. */
function serializeNotification(row: NotificationRow) {
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    read: row.readAt !== null,
    createdAt: row.createdAt.toISOString(),
    ...(row.href ? { href: row.href } : {}),
  };
}

/** Lists the user's notifications for the active role, newest first, with unread count. */
export async function listNotifications(
  userId: string,
  role: ActiveRole,
  input: { limit: number; cursor?: string | null },
) {
  const rows = await prisma.notification.findMany({
    where: { userId, role },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  const unreadCount = rows.filter((row) => row.readAt === null).length;
  const page = paginate(rows, input.limit, decodeCursor(input.cursor));
  return { ...page, items: page.items.map(serializeNotification), unreadCount };
}

/** Counts the user's unread notifications for the active role. */
export async function getUnreadCount(userId: string, role: ActiveRole) {
  const count = await prisma.notification.count({ where: { userId, role, readAt: null } });
  return { count };
}

/** Marks one of the user's notifications as read, idempotently. */
export async function markNotificationRead(userId: string, role: ActiveRole, id: string) {
  const notification = await prisma.notification.findFirst({ where: { id, userId, role } });
  if (!notification) {
    throw new NotFoundError("Notification not found.");
  }
  if (notification.readAt === null) {
    await prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  }
  return serializeNotification({ ...notification, readAt: notification.readAt ?? new Date() });
}

/** Marks every unread notification for the active role as read. */
export async function markAllNotificationsRead(userId: string, role: ActiveRole) {
  const result = await prisma.notification.updateMany({
    where: { userId, role, readAt: null },
    data: { readAt: new Date() },
  });
  return { updated: result.count };
}

/** Creates any missing seeker preference rows for the user, keeping saved choices. */
async function ensurePreferences(userId: string): Promise<void> {
  await prisma.notificationPreference.createMany({
    data: PREFERENCE_DEFAULTS.map((preference) => ({ ...preference, userId })),
    skipDuplicates: true,
  });
}

/** Only the seeker catalog's events; employer rows for the same user stay out of seeker lists. */
const seekerEvents = { in: PREFERENCE_DEFAULTS.map((item) => item.event) };

/** Lists the user's notification preferences in catalog order. */
export async function listPreferences(userId: string) {
  await ensurePreferences(userId);
  const rows = await prisma.notificationPreference.findMany({
    where: { userId, event: seekerEvents },
  });
  const order = new Map(PREFERENCE_DEFAULTS.map((item, index) => [item.event, index]));
  const items = [...rows]
    .sort((a, b) => (order.get(a.event) ?? 99) - (order.get(b.event) ?? 99))
    .map((row) => ({
      event: row.event,
      label: row.label,
      enabled: row.enabled,
      locked: row.locked,
      ...(row.explanation ? { explanation: row.explanation } : {}),
    }));
  return { items };
}

/**
 * Applies known preference changes; locked events keep their server-owned value.
 * @throws ValidationError when an event is not in the supported catalog.
 */
export async function updatePreferences(
  userId: string,
  changes: { event: string; enabled: boolean }[],
) {
  const known = new Map(PREFERENCE_DEFAULTS.map((item) => [item.event, item]));
  const details: Record<string, string[]> = {};
  changes.forEach((change, index) => {
    if (!known.has(change.event)) {
      (details[`preferences.${index}.event`] ??= []).push("Unknown notification preference.");
    }
  });
  if (Object.keys(details).length > 0) {
    throw new ValidationError("The request is invalid.", details);
  }
  await ensurePreferences(userId);
  await prisma.$transaction(
    changes.map((change) => {
      const preference = known.get(change.event);
      return prisma.notificationPreference.update({
        where: { userId_event: { userId, event: change.event } },
        data: { enabled: preference?.locked ? preference.enabled : change.enabled },
      });
    }),
  );
  return listPreferences(userId);
}
