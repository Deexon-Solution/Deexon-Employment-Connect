import type { ReportStatus } from "../../generated/prisma/enums.js";
import { InvalidStateTransitionError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { recordAdminAction, sendAdminNotification } from "./admin-audit.service.js";

type ReportRow = {
  id: string;
  status: ReportStatus;
  reporterUserId: string | null;
};

function requireOpen(report: ReportRow) {
  if (report.status !== "OPEN") {
    throw new InvalidStateTransitionError("Only an open report can be resolved or dismissed.", {
      status: ["Resolve or dismiss the report first."],
    });
  }
}

async function userEmail(userId: string | null): Promise<string | null> {
  if (!userId) {
    return null;
  }
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  return user?.email ?? null;
}

function adminNotification(userId: string, emailTo: string | null, title: string, message: string) {
  return {
    userId,
    type: "admin_action",
    title,
    message,
    href: "/admin/reports",
    emailTo: emailTo ?? undefined,
    emailSubject: title,
  };
}

/** Resolves a review report: hide, unhide or take no action on the review. */
export async function resolveReviewReport(input: {
  adminUserId: string;
  reportId: string;
  action: "hide" | "unhide" | "none" | "take_down";
  note: string;
}): Promise<void> {
  if (!["hide", "unhide", "none"].includes(input.action)) {
    throw new ValidationError("Invalid action for a review report.", {
      action: ["Use hide, unhide or none for a review report."],
    });
  }
  const report = await prisma.reviewReport.findUnique({
    where: { id: input.reportId },
    select: { id: true, status: true, reporterUserId: true, reviewId: true },
  });
  if (!report) {
    throw new NotFoundError("Report not found.");
  }
  requireOpen(report);
  const review = await prisma.review.findUnique({
    where: { id: report.reviewId },
    select: { id: true, status: true, reviewerId: true },
  });
  if (!review) {
    throw new NotFoundError("Review not found.");
  }
  const reporterEmail = await userEmail(report.reporterUserId);
  const reviewerEmail = await userEmail(review.reviewerId);
  let targetUserId: string;
  let targetEmail: string | null;
  let title: string;
  let message: string;
  let reviewStatus: "HIDDEN" | "VISIBLE" | null = null;
  if (input.action === "hide") {
    reviewStatus = "HIDDEN";
    targetUserId = review.reviewerId;
    targetEmail = reviewerEmail;
    title = "Review hidden";
    message = `A review you wrote has been hidden: ${input.note}`;
  } else if (input.action === "unhide") {
    reviewStatus = "VISIBLE";
    targetUserId = review.reviewerId;
    targetEmail = reviewerEmail;
    title = "Review restored";
    message = `A review you wrote has been restored: ${input.note}`;
  } else {
    targetUserId = report.reporterUserId ?? review.reviewerId;
    targetEmail = reporterEmail ?? reviewerEmail;
    title = "Report resolved";
    message = `Your report has been resolved with no action: ${input.note}`;
  }
  await prisma.$transaction(async (tx) => {
    await tx.reviewReport.update({
      where: { id: input.reportId },
      data: { status: "RESOLVED", resolutionNote: input.note, resolvedById: input.adminUserId },
    });
    if (reviewStatus) {
      await tx.review.update({ where: { id: review.id }, data: { status: reviewStatus } });
    }
    await recordAdminAction({
      tx,
      adminUserId: input.adminUserId,
      action: `resolve_review_report_${input.action}`,
      targetType: "review_report",
      targetId: input.reportId,
      note: input.note,
      notification: adminNotification(targetUserId, targetEmail, title, message),
    });
  });
  await sendAdminNotification(adminNotification(targetUserId, targetEmail, title, message));
}

/** Dismisses a review report without touching the review. */
export async function dismissReviewReport(input: {
  adminUserId: string;
  reportId: string;
  note: string;
}): Promise<void> {
  const report = await prisma.reviewReport.findUnique({
    where: { id: input.reportId },
    select: { id: true, status: true, reporterUserId: true },
  });
  if (!report) {
    throw new NotFoundError("Report not found.");
  }
  requireOpen(report);
  const reporterEmail = await userEmail(report.reporterUserId);
  const notification = adminNotification(
    report.reporterUserId ?? "",
    reporterEmail,
    "Report dismissed",
    `Your report has been dismissed: ${input.note}`,
  );
  await prisma.$transaction(async (tx) => {
    await tx.reviewReport.update({
      where: { id: input.reportId },
      data: { status: "DISMISSED", resolutionNote: input.note, resolvedById: input.adminUserId },
    });
    await recordAdminAction({
      tx,
      adminUserId: input.adminUserId,
      action: "dismiss_review_report",
      targetType: "review_report",
      targetId: input.reportId,
      note: input.note,
      notification,
    });
  });
  await sendAdminNotification(notification);
}

/** Resolves a listing report: take the listing down or take no action. */
export async function resolveListingReport(input: {
  adminUserId: string;
  reportId: string;
  action: "hide" | "unhide" | "none" | "take_down";
  note: string;
}): Promise<void> {
  if (!["take_down", "none"].includes(input.action)) {
    throw new ValidationError("Invalid action for a listing report.", {
      action: ["Use take_down or none for a listing report."],
    });
  }
  const report = await prisma.listingReport.findUnique({
    where: { id: input.reportId },
    select: { id: true, status: true, reporterUserId: true, jobId: true },
  });
  if (!report) {
    throw new NotFoundError("Report not found.");
  }
  requireOpen(report);
  const job = await prisma.job.findUnique({
    where: { id: report.jobId },
    include: { employer: { select: { ownerUserId: true, email: true } } },
  });
  if (!job) {
    throw new NotFoundError("Listing not found.");
  }
  const reporterEmail = await userEmail(report.reporterUserId);
  let targetUserId: string;
  let targetEmail: string | null;
  let title: string;
  let message: string;
  if (input.action === "take_down") {
    targetUserId = job.employer.ownerUserId;
    targetEmail = job.employer.email;
    title = "Listing taken down";
    message = `Your job listing has been taken down: ${input.note}`;
  } else {
    targetUserId = report.reporterUserId ?? job.employer.ownerUserId;
    targetEmail = reporterEmail ?? job.employer.email;
    title = "Report resolved";
    message = `Your report has been resolved with no action: ${input.note}`;
  }
  await prisma.$transaction(async (tx) => {
    await tx.reviewReport.update({
      where: { id: input.reportId },
      data: { status: "RESOLVED", resolutionNote: input.note, resolvedById: input.adminUserId },
    });
    if (input.action === "take_down") {
      await tx.job.update({
        where: { id: report.jobId },
        data: { status: "CLOSED", moderationNote: input.note },
      });
    }
    await recordAdminAction({
      tx,
      adminUserId: input.adminUserId,
      action: `resolve_listing_report_${input.action}`,
      targetType: "listing_report",
      targetId: input.reportId,
      note: input.note,
      notification: adminNotification(targetUserId, targetEmail, title, message),
    });
  });
  await sendAdminNotification(adminNotification(targetUserId, targetEmail, title, message));
}

/** Dismisses a listing report without touching the listing. */
export async function dismissListingReport(input: {
  adminUserId: string;
  reportId: string;
  note: string;
}): Promise<void> {
  const report = await prisma.listingReport.findUnique({
    where: { id: input.reportId },
    select: { id: true, status: true, reporterUserId: true },
  });
  if (!report) {
    throw new NotFoundError("Report not found.");
  }
  requireOpen(report);
  const reporterEmail = await userEmail(report.reporterUserId);
  const notification = adminNotification(
    report.reporterUserId ?? "",
    reporterEmail,
    "Report dismissed",
    `Your report has been dismissed: ${input.note}`,
  );
  await prisma.$transaction(async (tx) => {
    await tx.listingReport.update({
      where: { id: input.reportId },
      data: { status: "DISMISSED", resolutionNote: input.note, resolvedById: input.adminUserId },
    });
    await recordAdminAction({
      tx,
      adminUserId: input.adminUserId,
      action: "dismiss_listing_report",
      targetType: "listing_report",
      targetId: input.reportId,
      note: input.note,
      notification,
    });
  });
  await sendAdminNotification(notification);
}
