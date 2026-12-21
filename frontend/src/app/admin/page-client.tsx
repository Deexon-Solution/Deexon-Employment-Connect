"use client";

import Link from "next/link";

import { useQuery } from "@tanstack/react-query";

import {
  AdminEmptyState,
  AdminErrorState,
  AdminListSkeleton,
} from "@/components/admin/list-states";
import { CountUp } from "@/components/motion";
import { Card, PageHeader } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import { adminKeys, fetchDashboardCounts } from "@/services/admin";
import type { DashboardCounts } from "@/types/admin";

/** Sums every value in a status-count record. */
function sumCounts(counts: Record<string, number>) {
  return Object.values(counts).reduce((total, count) => total + count, 0);
}

/** Returns the jobs-waiting count across the backend's review status names. */
function countJobsWaiting(counts: DashboardCounts) {
  return (counts.jobsByStatus.IN_REVIEW ?? 0) + (counts.jobsByStatus.PENDING_REVIEW ?? 0);
}

/** Renders one dashboard number block linking to its queue. */
function CountBlock({
  label,
  count,
  href,
  isFeatured = false,
}: {
  label: string;
  count: number;
  href: string;
  /** Shows the tile in the dark style, for the first and most urgent queue. */
  isFeatured?: boolean;
}) {
  return (
    <Link
      href={href}
      data-reveal=""
      className={cn(
        "hover-lift block rounded-[24px] border p-5 shadow-card",
        isFeatured
          ? "on-dark border-transparent bg-ink text-on-dark"
          : "border-border/70 bg-surface-raised",
      )}
    >
      <span className={cn("label-caps text-[11px]", isFeatured ? "text-on-dark-muted" : "text-muted")}>
        {label}
      </span>
      <CountUp value={count} className="mt-2 block font-display text-[44px] leading-none" />
      <span className="label-caps mt-3 block text-[11px] underline underline-offset-4">
        Review →
      </span>
    </Link>
  );
}

/** Renders the oldest waiting item for one queue, or an empty state when clear. */
function OldestQueueItem({
  title,
  href,
  waiting,
}: {
  title: string;
  href: string;
  waiting: DashboardCounts["oldestWaiting"]["verification"];
}) {
  return (
    <Card className="grid gap-3">
      <h2 className="font-display text-[24px] leading-none">{title}</h2>
      {waiting ? (
        <>
          <p className="text-sm text-secondary">
            Waiting since {formatDate(waiting.createdAt)}
          </p>
          <Link href={href} className="label-caps text-[12px] underline underline-offset-4">
            Review →
          </Link>
        </>
      ) : (
        <p className="text-sm text-secondary">Nothing waiting. Good work.</p>
      )}
    </Card>
  );
}

/** Renders the admin dashboard counts and oldest waiting items. */
export default function AdminDashboard() {
  const query = useQuery({ queryKey: adminKeys.dashboard, queryFn: fetchDashboardCounts });

  if (query.isPending) {
    return (
      <div className="grid gap-6">
        <PageHeader eyebrow="DX CONNECT STAFF" title="Dashboard" />
        <AdminListSkeleton rowCount={3} />
      </div>
    );
  }
  if (query.isError) {
    return (
      <div className="grid gap-6">
        <PageHeader eyebrow="DX CONNECT STAFF" title="Dashboard" />
        <AdminErrorState error={query.error} onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const counts = query.data;
  const oldest = counts.oldestWaiting;
  const hasWaiting = oldest.verification || oldest.moderation || oldest.reports;

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="DX CONNECT STAFF" title="Dashboard" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <CountBlock
          isFeatured
          label="Employers waiting"
          count={counts.employersByVerificationStatus.PENDING ?? 0}
          href="/admin/employers"
        />
        <CountBlock label="Jobs waiting" count={countJobsWaiting(counts)} href="/admin/jobs" />
        <CountBlock label="Open reports" count={counts.openReports} href="/admin/reports" />
        <CountBlock
          label="Applications this week"
          count={sumCounts(counts.applicationsByStatusThisWeek)}
          href="/admin/exports"
        />
        <CountBlock
          label="Placements this month"
          count={counts.placementsConfirmedThisMonth}
          href="/admin/exports"
        />
      </div>
      {hasWaiting ? (
        <div className="grid gap-4 md:grid-cols-3">
          <OldestQueueItem
            title="Employer verification"
            href={
              oldest.verification
                ? `/admin/employers?employer=${encodeURIComponent(oldest.verification.id)}`
                : "/admin/employers"
            }
            waiting={oldest.verification}
          />
          <OldestQueueItem
            title="Job moderation"
            href={
              oldest.moderation
                ? `/admin/jobs?job=${encodeURIComponent(oldest.moderation.id)}`
                : "/admin/jobs"
            }
            waiting={oldest.moderation}
          />
          <OldestQueueItem
            title="Reports"
            href={`/admin/reports?kind=${oldest.reports?.kind ?? "reviews"}`}
            waiting={oldest.reports}
          />
        </div>
      ) : (
        <AdminEmptyState />
      )}
    </div>
  );
}
