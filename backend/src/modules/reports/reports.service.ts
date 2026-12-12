import type { ReportStatus } from "../../generated/prisma/enums.js";
import { NotFoundError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import type { ReportInput } from "./reports.schemas.js";

export type ReportOutput = {
  id: string;
  status: string;
  createdAt: string;
};

/** Reports a review for moderation. Returns the existing report if the user already reported it. */
export async function reportReview(
  userId: string,
  reviewId: string,
  input: ReportInput,
): Promise<ReportOutput> {
  const review = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!review) {
    throw new NotFoundError("Review not found.");
  }

  const existing = await prisma.reviewReport.findFirst({
    where: { reviewId, reporterUserId: userId },
  });
  if (existing) {
    return serializeReport(existing);
  }

  const report = await prisma.reviewReport.create({
    data: {
      reviewId,
      reporterUserId: userId,
      reason: input.reason,
      details: input.details ?? null,
      status: "OPEN",
    },
  });
  return serializeReport(report);
}

/** Reports a listing for moderation. Returns the existing report if the user already reported it. */
export async function reportListing(
  userId: string,
  jobId: string,
  input: ReportInput,
): Promise<ReportOutput> {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) {
    throw new NotFoundError("Listing not found.");
  }

  const existing = await prisma.listingReport.findFirst({
    where: { jobId, reporterUserId: userId },
  });
  if (existing) {
    return serializeReport(existing);
  }

  const report = await prisma.listingReport.create({
    data: {
      jobId,
      reporterUserId: userId,
      reason: input.reason,
      details: input.details ?? null,
      status: "OPEN",
    },
  });
  return serializeReport(report);
}

/** Serializes a stored report row into the API report shape. */
function serializeReport(report: {
  id: string;
  status: ReportStatus;
  createdAt: Date;
}): ReportOutput {
  return {
    id: report.id,
    status: report.status,
    createdAt: report.createdAt.toISOString(),
  };
}
