import type { EmployerVerificationStatus } from "../../generated/prisma/enums.js";
import { InvalidStateTransitionError, NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { recordAdminAction, sendAdminNotification } from "./admin-audit.service.js";
import { EMPLOYER_DOCUMENT_KINDS } from "../employer/employer.serializers.js";

export type EmployerDecisionOutput = {
  id: string;
  verificationStatus: EmployerVerificationStatus;
  verificationNote: string | null;
};

/** Loads an employer or throws 404. */
async function loadEmployer(employerId: string) {
  const employer = await prisma.employer.findUnique({ where: { id: employerId } });
  if (!employer) {
    throw new NotFoundError("Employer not found.");
  }
  return employer;
}

/** Requires the employer to be PENDING, otherwise reports a state-transition conflict. */
function requirePending(employer: { verificationStatus: EmployerVerificationStatus }) {
  if (employer.verificationStatus !== "PENDING") {
    throw new InvalidStateTransitionError("Only a pending employer can be verified or rejected.", {
      to: ["Submit the business for verification first."],
    });
  }
}

/** Builds the notification sent to the employer owner after a verification decision. */
function verificationNotification(
  employer: { email: string | null; id: string; ownerUserId: string },
  title: string,
  message: string,
) {
  return {
    userId: employer.ownerUserId,
    type: "admin_action",
    title,
    message,
    href: `/employer/verification`,
    emailTo: employer.email ?? undefined,
    emailSubject: title,
  };
}

/** Approves a pending employer: moves to VERIFIED and accepts all verification documents. */
export async function approveEmployer(input: {
  adminUserId?: string | null;
  employerId: string;
  note?: string | null;
}): Promise<EmployerDecisionOutput> {
  const employer = await loadEmployer(input.employerId);
  requirePending(employer);
  const notification = verificationNotification(
    employer,
    "Business verified",
    "Your business has been verified.",
  );
  const withAudit = Boolean(input.adminUserId);
  await prisma.$transaction(async (tx) => {
    await tx.employer.update({
      where: { id: input.employerId },
      data: { verificationStatus: "VERIFIED", verificationNote: null, verifiedAt: new Date() },
    });
    await tx.document.updateMany({
      where: { ownerUserId: employer.ownerUserId, type: { in: EMPLOYER_DOCUMENT_KINDS } },
      data: { status: "ACCEPTED" },
    });
    if (withAudit) {
      await recordAdminAction({
        tx,
        adminUserId: input.adminUserId!,
        action: "verify_employer",
        targetType: "employer",
        targetId: input.employerId,
        note: input.note ?? null,
        notification,
      });
    }
  });
  if (withAudit) {
    await sendAdminNotification(notification);
  }
  return { id: employer.id, verificationStatus: "VERIFIED", verificationNote: null };
}

/** Requests changes from a pending employer, optionally rejecting documents with reasons. */
export async function requestEmployerChanges(input: {
  adminUserId?: string | null;
  employerId: string;
  note: string;
  documentRejections?: { documentId: string; reason: string }[] | null;
}): Promise<EmployerDecisionOutput> {
  const employer = await loadEmployer(input.employerId);
  requirePending(employer);
  const notification = verificationNotification(
    employer,
    "Verification changes requested",
    `Your business verification needs changes: ${input.note}`,
  );
  const withAudit = Boolean(input.adminUserId);
  await prisma.$transaction(async (tx) => {
    await tx.employer.update({
      where: { id: input.employerId },
      data: {
        verificationStatus: "CHANGES_REQUESTED",
        verificationNote: input.note,
        verifiedAt: null,
      },
    });
    for (const rejection of input.documentRejections ?? []) {
      await tx.document.updateMany({
        where: {
          id: rejection.documentId,
          ownerUserId: employer.ownerUserId,
          type: { in: EMPLOYER_DOCUMENT_KINDS },
        },
        data: { status: "REJECTED", rejectionReason: rejection.reason },
      });
    }
    if (withAudit) {
      await recordAdminAction({
        tx,
        adminUserId: input.adminUserId!,
        action: "request_employer_changes",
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
  return { id: employer.id, verificationStatus: "CHANGES_REQUESTED", verificationNote: input.note };
}

/** Rejects a pending employer. */
export async function rejectEmployer(input: {
  adminUserId?: string | null;
  employerId: string;
  note: string;
}): Promise<EmployerDecisionOutput> {
  const employer = await loadEmployer(input.employerId);
  requirePending(employer);
  const notification = verificationNotification(
    employer,
    "Verification rejected",
    `Your business verification was rejected: ${input.note}`,
  );
  const withAudit = Boolean(input.adminUserId);
  await prisma.$transaction(async (tx) => {
    await tx.employer.update({
      where: { id: input.employerId },
      data: { verificationStatus: "REJECTED", verificationNote: input.note, verifiedAt: null },
    });
    if (withAudit) {
      await recordAdminAction({
        tx,
        adminUserId: input.adminUserId!,
        action: "reject_employer",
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
  return { id: employer.id, verificationStatus: "REJECTED", verificationNote: input.note };
}
