import { prisma } from "../../lib/prisma.js";

export type DashboardCounts = {
  employersByVerificationStatus: Record<string, number>;
  jobsByStatus: Record<string, number>;
  applicationsByStatusThisWeek: Record<string, number>;
  applicationsByStatusTotal: Record<string, number>;
  placementsConfirmedThisMonth: number;
  openReports: number;
  oldestWaiting: {
    verification: { id: string; createdAt: string } | null;
    moderation: { id: string; createdAt: string } | null;
    reports: { id: string; kind: "reviews" | "listings"; createdAt: string } | null;
  };
};

/** Returns the start of the current week in UTC (Monday 00:00). */
function weekStart(): Date {
  const now = new Date();
  const day = now.getUTCDay();
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  monday.setUTCDate(monday.getUTCDate() - (day === 0 ? 6 : day - 1));
  return monday;
}

/** Returns the start of the current month in UTC. */
function monthStart(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

/** Builds the admin dashboard: queue counts, application stats and the oldest waiting item per queue. */
export async function getDashboardCounts(): Promise<DashboardCounts> {
  const [
    employerRows,
    jobRows,
    totalApplicationRows,
    weekApplicationRows,
    placementRows,
    reviewReportCount,
    listingReportCount,
  ] = await Promise.all([
    prisma.employer.groupBy({ by: ["verificationStatus"], _count: true }),
    prisma.job.groupBy({ by: ["status"], _count: true }),
    prisma.application.groupBy({ by: ["status"], _count: true }),
    prisma.application.groupBy({
      by: ["status"],
      where: { createdAt: { gte: weekStart() } },
      _count: true,
    }),
    prisma.placement.aggregate({
      where: { confirmedAt: { not: null }, createdAt: { gte: monthStart() } },
      _count: true,
    }),
    prisma.reviewReport.count({ where: { status: "OPEN" } }),
    prisma.listingReport.count({ where: { status: "OPEN" } }),
  ]);

  const employersByVerificationStatus: Record<string, number> = {};
  for (const row of employerRows) {
    employersByVerificationStatus[row.verificationStatus] = row._count;
  }
  const jobsByStatus: Record<string, number> = {};
  for (const row of jobRows) {
    jobsByStatus[row.status] = row._count;
  }
  const applicationsByStatusTotal: Record<string, number> = {};
  const applicationsByStatusThisWeek: Record<string, number> = {};
  for (const row of totalApplicationRows) {
    applicationsByStatusTotal[row.status] = row._count;
  }
  for (const row of weekApplicationRows) {
    applicationsByStatusThisWeek[row.status] = row._count;
  }

  const [oldestEmployer, oldestJob, oldestReport] = await Promise.all([
    prisma.employer.findFirst({
      where: { verificationStatus: "PENDING" },
      orderBy: [{ updatedAt: "asc" }, { id: "asc" }],
      select: { id: true, createdAt: true },
    }),
    prisma.job.findFirst({
      where: { status: "IN_REVIEW" },
      orderBy: [{ updatedAt: "asc" }, { id: "asc" }],
      select: { id: true, createdAt: true },
    }),
    findOldestOpenReport(),
  ]);

  return {
    employersByVerificationStatus,
    jobsByStatus,
    applicationsByStatusThisWeek,
    applicationsByStatusTotal,
    placementsConfirmedThisMonth: placementRows._count,
    openReports: reviewReportCount + listingReportCount,
    oldestWaiting: {
      verification: oldestEmployer
        ? { id: oldestEmployer.id, createdAt: oldestEmployer.createdAt.toISOString() }
        : null,
      moderation: oldestJob
        ? { id: oldestJob.id, createdAt: oldestJob.createdAt.toISOString() }
        : null,
      reports: oldestReport
        ? {
            id: oldestReport.id,
            kind: oldestReport.kind,
            createdAt: oldestReport.createdAt.toISOString(),
          }
        : null,
    },
  };
}

/** Finds the oldest open report across review and listing reports, with which list it is in. */
async function findOldestOpenReport() {
  const oldestFirst = [{ createdAt: "asc" as const }, { id: "asc" as const }];
  const [review, listing] = await Promise.all([
    prisma.reviewReport.findFirst({
      where: { status: "OPEN" },
      orderBy: oldestFirst,
      select: { id: true, createdAt: true },
    }),
    prisma.listingReport.findFirst({
      where: { status: "OPEN" },
      orderBy: oldestFirst,
      select: { id: true, createdAt: true },
    }),
  ]);
  if (!listing || (review && review.createdAt <= listing.createdAt)) {
    return review ? { ...review, kind: "reviews" as const } : null;
  }
  return { ...listing, kind: "listings" as const };
}
