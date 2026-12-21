"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useInfiniteQuery } from "@tanstack/react-query";

import { JobPanel } from "@/components/admin/job-panel";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminListSkeleton,
} from "@/components/admin/list-states";
import {
  LoadMore,
  PageHeader,
  Skeleton,
  StatusBadge,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Toast,
} from "@/components/ui";
import { formatDate } from "@/lib/format";
import { adminKeys, listJobsForModeration } from "@/services/admin";
import type { AdminJob } from "@/types/admin";

/** Renders one job row in the desktop moderation table. */
function JobTableRow({ job, onSelect }: { job: AdminJob; onSelect: (jobId: string) => void }) {
  return (
    <TableRow>
      <TableCell>
        <button
          type="button"
          onClick={() => onSelect(job.id)}
          className="min-h-11 text-left font-semibold underline underline-offset-4"
        >
          {job.title}
        </button>
      </TableCell>
      <TableCell>{job.employerName}</TableCell>
      <TableCell>
        <StatusBadge status={job.employerVerificationStatus} />
      </TableCell>
      <TableCell>{job.location}</TableCell>
      <TableCell>{formatDate(job.updatedAt)}</TableCell>
    </TableRow>
  );
}

/** Renders jobs waiting for review, oldest first, with a detail panel. */
function JobsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("job");
  const [toastMessage, setToastMessage] = useState("");

  const query = useInfiniteQuery({
    queryKey: adminKeys.jobs,
    queryFn: ({ pageParam }) => listJobsForModeration({ cursor: pageParam ?? undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasMore ? (lastPage.pageInfo.nextCursor ?? undefined) : undefined,
  });

  const jobs = query.data?.pages.flatMap((page) => page.items) ?? [];
  const lastPage = query.data?.pages.at(-1);

  /** Opens one job in the side panel. */
  function handleSelectJob(jobId: string) {
    router.replace(`/admin/jobs?job=${jobId}`, { scroll: false });
  }

  /** Closes the panel and removes the job from the address. */
  function handleClosePanel() {
    router.replace("/admin/jobs", { scroll: false });
  }

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="DX CONNECT STAFF" title="JOBS" />
      {query.isPending && <AdminListSkeleton />}
      {query.isError && (
        <AdminErrorState error={query.error} onRetry={() => void query.refetch()} />
      )}
      {query.data && jobs.length === 0 && <AdminEmptyState />}
      {jobs.length > 0 && (
        <>
          <div className="hidden sm:block">
            <Table>
              <thead>
                <TableRow>
                  <TableHeaderCell>Job</TableHeaderCell>
                  <TableHeaderCell>Employer</TableHeaderCell>
                  <TableHeaderCell>Employer status</TableHeaderCell>
                  <TableHeaderCell>Location</TableHeaderCell>
                  <TableHeaderCell>Waiting since</TableHeaderCell>
                </TableRow>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <JobTableRow key={job.id} job={job} onSelect={handleSelectJob} />
                ))}
              </tbody>
            </Table>
          </div>
          <div className="grid gap-3 sm:hidden">
            {jobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => handleSelectJob(job.id)}
                className="grid gap-2 border border-border bg-white p-4 text-left"
              >
                <span className="font-semibold">{job.title}</span>
                <span className="text-sm text-secondary">
                  {job.employerName} · {job.location}
                </span>
                <span className="flex items-center gap-2">
                  <StatusBadge status={job.employerVerificationStatus} />
                  <span className="text-[13px] text-muted">{formatDate(job.updatedAt)}</span>
                </span>
              </button>
            ))}
          </div>
          <LoadMore
            hasMore={Boolean(lastPage?.pageInfo.hasMore)}
            loading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
            shown={jobs.length}
            total={lastPage?.pageInfo.total}
          />
        </>
      )}
      {selectedId && (
        <JobPanel jobId={selectedId} onClose={handleClosePanel} onDecided={setToastMessage} />
      )}
      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </div>
  );
}

/** Wraps the jobs view in Suspense for its search parameters. */
export default function JobsPageClient() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <JobsView />
    </Suspense>
  );
}
