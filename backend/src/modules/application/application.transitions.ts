import type { ApplicationStatus } from "../../generated/prisma/enums.js";
import type { PrismaClient } from "../../generated/prisma/client.js";

type TxClient = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$use" | "$extends">;
import { InvalidStateTransitionError } from "../../lib/errors.js";
import { logger } from "../../lib/logger.js";
import { prisma } from "../../lib/prisma.js";
import { sendEmail } from "../../lib/mailer.js";

const transitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  SUBMITTED: ["UNDER_REVIEW", "WITHDRAWN", "REJECTED"],
  UNDER_REVIEW: ["SHORTLISTED", "REJECTED", "WITHDRAWN"],
  SHORTLISTED: ["INTERVIEW_SCHEDULED", "REJECTED", "WITHDRAWN"],
  INTERVIEW_SCHEDULED: ["INTERVIEW_COMPLETED", "WITHDRAWN"],
  INTERVIEW_COMPLETED: ["OFFER", "REJECTED"],
  OFFER: ["PLACEMENT", "OFFER_DECLINED"],
  PLACEMENT: ["PLACEMENT"],
  WITHDRAWN: [],
  REJECTED: [],
  OFFER_DECLINED: [],
};

/** Returns true when an application may move from one status to another. */
export function canTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return transitions[from].includes(to);
}

type NotificationInput = {
  userId: string;
  title: string;
  message: string;
  href?: string | null;
  emailTo?: string | null;
  emailSubject?: string | null;
};

type ExtraWrites = (tx: TxClient) => Promise<unknown>;

/**
 * Writes a status event, updates the application status and creates a notification for the other
 * side, all in one database transaction. The notification email is sent after the transaction
 * succeeds and a delivery failure is logged, never fatal. An optional `extraWrites` callback runs
 * inside the same transaction so related changes (such as a placement confirmation) are atomic.
 * @throws InvalidStateTransitionError when the move is not allowed.
 */
export async function recordTransition(input: {
  applicationId: string;
  fromStatus: ApplicationStatus;
  toStatus: ApplicationStatus;
  actorUserId: string | null;
  note?: string | null;
  notification: NotificationInput;
  extraWrites?: ExtraWrites;
}): Promise<void> {
  const { applicationId, fromStatus, toStatus, actorUserId, note, notification, extraWrites } =
    input;

  if (!canTransition(fromStatus, toStatus)) {
    throw new InvalidStateTransitionError(
      `Cannot move an application from ${fromStatus} to ${toStatus}.`,
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.applicationStatusEvent.create({
      data: {
        applicationId,
        fromStatus,
        toStatus,
        actorUserId,
        note: note ?? null,
      },
    });
    await tx.application.update({
      where: { id: applicationId },
      data: { status: toStatus },
    });
    await tx.notification.create({
      data: {
        userId: notification.userId,
        title: notification.title,
        message: notification.message,
        href: notification.href ?? null,
        readAt: null,
      },
    });
    if (extraWrites) {
      await extraWrites(tx);
    }
  });

  try {
    await sendEmail({
      to: notification.emailTo ?? "",
      subject: notification.emailSubject ?? notification.title,
      text: notification.message,
    });
  } catch (error) {
    logger.error({ err: error, applicationId }, "notification email failed after status change");
  }
}
