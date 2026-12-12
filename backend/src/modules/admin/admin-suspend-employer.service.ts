import type { EmployerVerificationStatus } from "../../generated/prisma/enums.js";
import { InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { recordAdminAction, sendAdminNotification } from "./admin-audit.service.js";

export type SuspensionOutput = {
  id: string;
  verificationStatus: EmployerVerificationStatus;
  suspendedAt: Date | null;
  suspensionNote: string | null;
};

function suspensionNotification(
  employer: { email: string | null; id: string; ownerUserId: string },
  title: string,
  message: string,
) {
  return {
    userId: employer.ownerUserId,
    type: "admin_action",
    title,
    message,
    href: "/employer/dashboard",
    emailTo: employer.email ?? undefined,
    emailSubject: title,
  };
}

/** Suspends a verified employer so its live jobs stop appearing publicly. */
export async function suspendEmployer(input: {
  adminUserId?: string | null;
  employerId: string;
  note: string;
}): Promise<SuspensionOutput> {
  const employer = await prisma.employer.findUnique({ where: { id: input.employerId } });
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }
  if (employer.verificationStatus !== "VERIFIED" || employer.suspendedAt !== null) {
    throw new InvalidStateTransitionError("Only a verified, active employer can be suspended.", {
      to: ["Verify and activate the employer first."],
    });
  }
  const notification = suspensionNotification(
    employer,
    "Account suspended",
    `Your employer account has been suspended: ${input.note}`,
  );
  const withAudit = Boolean(input.adminUserId);
  await prisma.$transaction(async (tx) => {
    await tx.employer.update({
      where: { id: input.employerId },
      data: { suspendedAt: new Date(), suspensionNote: input.note },
    });
    if (withAudit) {
      await recordAdminAction({
        tx,
        adminUserId: input.adminUserId!,
        action: "suspend_employer",
        targetType: "employer",
        targetId: input.employerId,
        note: input.note,
        notification,
      });
    }
  });
  if (withAudit) {
    await sendAdminNotification(notification);
  }
  return {
    id: employer.id,
    verificationStatus: employer.verificationStatus,
    suspendedAt: new Date(),
    suspensionNote: input.note,
  };
}

/** Reinstates a suspended employer; its unexpired live jobs return to public view. */
export async function reinstateEmployer(input: {
  adminUserId?: string | null;
  employerId: string;
  note: string;
}): Promise<SuspensionOutput> {
  const employer = await prisma.employer.findUnique({ where: { id: input.employerId } });
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }
  if (employer.suspendedAt === null) {
    throw new InvalidStateTransitionError("Only a suspended employer can be reinstated.", {
      to: ["Suspend the employer first."],
    });
  }
  const notification = suspensionNotification(
    employer,
    "Account reinstated",
    `Your employer account has been reinstated: ${input.note}`,
  );
  const withAudit = Boolean(input.adminUserId);
  await prisma.$transaction(async (tx) => {
    await tx.employer.update({
      where: { id: input.employerId },
      data: { suspendedAt: null, suspensionNote: null },
    });
    if (withAudit) {
      await recordAdminAction({
        tx,
        adminUserId: input.adminUserId!,
        action: "reinstate_employer",
        targetType: "employer",
        targetId: input.employerId,
        note: input.note,
        notification,
      });
    }
  });
  if (withAudit) {
    await sendAdminNotification(notification);
  }
  return {
    id: employer.id,
    verificationStatus: employer.verificationStatus,
    suspendedAt: null,
    suspensionNote: null,
  };
}
