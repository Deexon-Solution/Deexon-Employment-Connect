"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useInfiniteQuery } from "@tanstack/react-query";

import { JobPanel } from "@/components/admin/job-panel";
import { JobCard, JobTableRow } from "@/components/admin/job-rows";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminListSkeleton,
} from "@/components/admin/list-states";
import {
  LoadMore,
  PageHeader,
  Skeleton,
  Table,
  TableHeaderCell,
  TableRow,
  Tabs,
  Toast,
} from "@/components/ui";
import { adminKeys, listJobsForModeration } from "@/services/admin";

/** The job lists staff can switch between: the review queue, and live jobs to take down. */
const STATUS_TABS = [
  { id: "IN_REVIEW", label: "WAITING FOR REVIEW" },
  { id: "LIVE", label: "LIVE" },
];

/** Renders the review queue (oldest first) or live jobs (newest first), with a detail panel. */
function JobsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeStatus = searchParams.get("status") === "LIVE" ? "LIVE" : "IN_REVIEW";
  const selectedId = searchParams.get("job");
  const [toastMessage, setToastMessage] = useState("");

  const query = useInfiniteQuery({
    queryKey: [...adminKeys.jobs, activeStatus],
    queryFn: ({ pageParam }) =>
      listJobsForModeration({ status: activeStatus, cursor: pageParam ?? undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasMore ? (lastPage.pageInfo.nextCursor ?? undefined) : undefined,
  });

  const jobs = query.data?.pages.flatMap((page) => page.items) ?? [];
  const lastPage = query.data?.pages.at(-1);

  /** Switches between the review queue and live jobs, closing any open job. */
  function handleStatusChange(status: string) {
    router.replace(`/admin/jobs?status=${status}`, { scroll: false });
  }

  /** Opens one job in the side panel. */
  function handleSelectJob(jobId: string) {
    router.replace(`/admin/jobs?status=${activeStatus}&job=${jobId}`, { scroll: false });
  }

  /** Closes the panel and removes the job from the address. */
  function handleClosePanel() {
    router.replace(`/admin/jobs?status=${activeStatus}`, { scroll: false });
  }

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="DX CONNECT STAFF" title="Jobs" />
      <Tabs
        tabs={STATUS_TABS}
        active={activeStatus}
        onChange={handleStatusChange}
        label="Job list"
      />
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
                  <TableHeaderCell>Last updated</TableHeaderCell>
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
              <JobCard key={job.id} job={job} onSelect={handleSelectJob} />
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
