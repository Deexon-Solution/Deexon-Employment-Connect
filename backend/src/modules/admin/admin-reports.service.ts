import type { ReportStatus } from "../../generated/prisma/enums.js";
import { decodeCursor, paginate } from "../../lib/pagination.js";
import { prisma } from "../../lib/prisma.js";

export type AdminReportItem = {
  kind: "review" | "listing";
  id: string;
  title: string;
  ownerId: string;
};

export type AdminReport = {
  id: string;
  status: string;
  reason: string;
  details: string | null;
  createdAt: string;
  reporterId: string | null;
  item: AdminReportItem;
  reportCount: number;
};

/** Lists review reports, defaulting to OPEN, newest first, with the reported review and report count. */
export async function listReviewReports(input: {
  status?: ReportStatus | null;
  limit: number;
  cursor?: string | null;
}): Promise<{
  items: AdminReport[];
  pageInfo: { nextCursor: string | null; hasMore: boolean; total?: number };
}> {
  const status = input.status ?? "OPEN";
  const reports = await prisma.reviewReport.findMany({
    where: { status },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    include: {
      review: {
        select: {
          id: true,
          rating: true,
          comment: true,
          status: true,
          employerId: true,
          placementId: true,
        },
      },
      reporter: { select: { id: true } },
    },
  });
  const reviewIds = reports.map((report) => report.reviewId);
  const counts = await countReportsByReview(reviewIds);
  const items: AdminReport[] = reports.map((report) => ({
    id: report.id,
    status: report.status,
    reason: report.reason,
    details: report.details ?? null,
    createdAt: report.createdAt.toISOString(),
    reporterId: report.reporterUserId,
    item: {
      kind: "review",
      id: report.reviewId,
      title: `Review ${report.review.rating}/5`,
      ownerId: report.review.employerId,
    },
    reportCount: counts[report.reviewId] ?? 0,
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

/** Lists listing reports, defaulting to OPEN, newest first, with the reported job and report count. */
export async function listListingReports(input: {
  status?: ReportStatus | null;
  limit: number;
  cursor?: string | null;
}): Promise<{
  items: AdminReport[];
  pageInfo: { nextCursor: string | null; hasMore: boolean; total?: number };
}> {
  const status = input.status ?? "OPEN";
  const reports = await prisma.listingReport.findMany({
    where: { status },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    include: {
      job: { select: { id: true, title: true, employerId: true } },
      reporter: { select: { id: true } },
    },
  });
  const jobIds = reports.map((report) => report.jobId);
  const counts = await countReportsByListing(jobIds);
  const items: AdminReport[] = reports.map((report) => ({
    id: report.id,
    status: report.status,
    reason: report.reason,
    details: report.details ?? null,
    createdAt: report.createdAt.toISOString(),
    reporterId: report.reporterUserId,
    item: {
      kind: "listing",
      id: report.jobId,
      title: report.job.title,
      ownerId: report.job.employerId,
    },
    reportCount: counts[report.jobId] ?? 0,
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

async function countReportsByReview(reviewIds: string[]): Promise<Record<string, number>> {
  const rows = await prisma.reviewReport.groupBy({
    by: ["reviewId"],
    where: { reviewId: { in: reviewIds } },
    _count: { id: true },
  });
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.reviewId] = row._count.id;
  }
  return counts;
}

async function countReportsByListing(jobIds: string[]): Promise<Record<string, number>> {
  const rows = await prisma.listingReport.groupBy({
    by: ["jobId"],
    where: { jobId: { in: jobIds } },
    _count: { id: true },
  });
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.jobId] = row._count.id;
  }
  return counts;
}
