import type { PrismaClient } from "../../generated/prisma/client.js";
import { logger } from "../../lib/logger.js";
import { prisma } from "../../lib/prisma.js";
import { sendEmail } from "../../lib/mailer.js";

type TxClient = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$use" | "$extends">;

type AdminNotification = {
  userId: string;
  title: string;
  message: string;
  href?: string | null;
  emailTo?: string | null;
  emailSubject?: string | null;
};

/** Writes an AdminAction audit row and a user notification inside the caller's transaction. */
export async function recordAdminAction(input: {
  tx: TxClient;
  adminUserId: string;
  action: string;
  targetType: string;
  targetId: string;
  note?: string | null;
  notification: AdminNotification;
}): Promise<void> {
  const { tx, adminUserId, action, targetType, targetId, note, notification } = input;
  await tx.adminAction.create({
    data: {
      adminUserId,
      action,
      targetType,
      targetId,
      note: note ?? null,
    },
  });
  await tx.notification.create({
    data: {
      userId: notification.userId,
      type: "admin_action",
      title: notification.title,
      message: notification.message,
      href: notification.href ?? null,
      readAt: null,
    },
  });
}

/** Sends the admin action email after the transaction commits; a delivery failure is logged only. */
export async function sendAdminNotification(notification: AdminNotification): Promise<void> {
  try {
    await sendEmail({
      to: notification.emailTo ?? "",
      subject: notification.emailSubject ?? notification.title,
      text: notification.message,
    });
  } catch (error) {
    logger.error(
      { err: error, userId: notification.userId, title: notification.title },
      "admin notification email failed after transaction",
    );
  }
}

/** Resolves the e-mail address of the user that owns an employer profile. */
export async function employerOwnerEmail(employerId: string): Promise<string | null> {
  const employer = await prisma.employer.findUnique({
    where: { id: employerId },
    select: { ownerUserId: true, email: true },
  });
  if (!employer) {
    return null;
  }
  return employer.email ?? null;
}
