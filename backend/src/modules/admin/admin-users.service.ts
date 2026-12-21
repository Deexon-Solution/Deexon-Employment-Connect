import { InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";
import { recordAdminAction, sendAdminNotification } from "./admin-audit.service.js";

export type AdminUser = {
  id: string;
  email: string;
  roles: string[];
  activeRole: string;
  disabledAt: Date | null;
  createdAt: Date;
};

/** Lists and searches users by email, with their roles, newest first. */
export async function listUsers(input: {
  search?: string | null;
  limit: number;
  cursor?: string | null;
}): Promise<{
  items: AdminUser[];
  pageInfo: { nextCursor: string | null; hasMore: boolean; total?: number };
}> {
  const users = await prisma.user.findMany({
    where: input.search ? { email: { contains: input.search, mode: "insensitive" } } : {},
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    include: {
      roles: { select: { role: true } },
    },
  });
  const items = users.map((user) => ({
    id: user.id,
    email: user.email,
    roles: user.roles.map((role) => role.role),
    activeRole: user.activeRole,
    disabledAt: user.disabledAt,
    createdAt: user.createdAt,
  }));
  const page = paginate(items, input.limit, decodeCursor(input.cursor));
  return {
    items: page.items,
    pageInfo: {
      nextCursor: page.pageInfo.nextCursor,
      hasMore: page.pageInfo.hasMore,
      total: page.pageInfo.total ?? undefined,
    },
  };
}

function accountNotification(
  user: { email: string | null; id: string },
  title: string,
  message: string,
) {
  return {
    userId: user.id,
    type: "admin_action",
    title,
    message,
    href: "/account",
    emailTo: user.email ?? undefined,
    emailSubject: title,
  };
}

/** Disables an account: sets disabledAt and revokes all of its sessions. */
export async function disableUser(input: {
  adminUserId: string;
  userId: string;
  note: string;
}): Promise<void> {
  if (input.adminUserId === input.userId) {
    throw new InvalidStateTransitionError("You cannot disable your own account.", {
      user: ["Disable a different account."],
    });
  }
  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { id: true, email: true, disabledAt: true },
  });
  if (!user) {
    throw new NotFoundError("User not found.");
  }
  if (user.disabledAt !== null) {
    throw new InvalidStateTransitionError("This account is already disabled.", {
      user: ["Enable the account first."],
    });
  }
  const notification = accountNotification(
    user,
    "Account disabled",
    `Your account has been disabled: ${input.note}`,
  );
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: input.userId }, data: { disabledAt: new Date() } });
    await tx.session.updateMany({
      where: { userId: input.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await recordAdminAction({
      tx,
      adminUserId: input.adminUserId,
      action: "disable_user",
      targetType: "user",
      targetId: input.userId,
      note: input.note,
      notification,
    });
  });
  await sendAdminNotification(notification);
}

/** Enables a disabled account so it can sign in again. */
export async function enableUser(input: {
  adminUserId: string;
  userId: string;
  note: string;
}): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { id: true, email: true, disabledAt: true },
  });
  if (!user) {
    throw new NotFoundError("User not found.");
  }
  if (user.disabledAt === null) {
    throw new InvalidStateTransitionError("This account is not disabled.", {
      user: ["The account is already active."],
    });
  }
  const notification = accountNotification(
    user,
    "Account enabled",
    `Your account has been enabled: ${input.note}`,
  );
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: input.userId }, data: { disabledAt: null } });
    await recordAdminAction({
      tx,
      adminUserId: input.adminUserId,
      action: "enable_user",
      targetType: "user",
      targetId: input.userId,
      note: input.note,
      notification,
    });
  });
  await sendAdminNotification(notification);
}
