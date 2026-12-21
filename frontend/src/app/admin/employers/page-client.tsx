"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useInfiniteQuery } from "@tanstack/react-query";

import { EmployerPanel } from "@/components/admin/employer-panel";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminListSkeleton,
} from "@/components/admin/list-states";
import {
  LoadMore,
  PageHeader,
  StatusBadge,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Tabs,
  Toast,
  Skeleton,
} from "@/components/ui";
import { formatDate } from "@/lib/format";
import { adminKeys, listEmployersForVerification } from "@/services/admin";
import type { AdminEmployer } from "@/types/admin";

/** Lists the verification statuses available as queue tabs, pending first. */
const STATUS_TABS = [
  { id: "PENDING", label: "PENDING" },
  { id: "VERIFIED", label: "VERIFIED" },
  { id: "CHANGES_REQUESTED", label: "CHANGES REQUESTED" },
  { id: "REJECTED", label: "REJECTED" },
  { id: "NOT_SUBMITTED", label: "NOT SUBMITTED" },
];

/** Renders one employer row in the desktop verification table. */
function EmployerTableRow({
  employer,
  onSelect,
}: {
  employer: AdminEmployer;
  onSelect: (employerId: string) => void;
}) {
  return (
    <TableRow>
      <TableCell>
        <button
          type="button"
          onClick={() => onSelect(employer.id)}
          className="min-h-11 text-left font-semibold underline underline-offset-4"
        >
          {employer.name}
        </button>
      </TableCell>
      <TableCell>{employer.location ?? "—"}</TableCell>
      <TableCell>{employer.contactPerson ?? "—"}</TableCell>
      <TableCell>
        <StatusBadge status={employer.suspendedAt ? "SUSPENDED" : employer.verificationStatus} />
      </TableCell>
      <TableCell>{employer.documentCount}</TableCell>
      <TableCell>{formatDate(employer.updatedAt)}</TableCell>
    </TableRow>
  );
}

/** Renders the employer verification queue with status tabs and a detail panel. */
function EmployersView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const activeStatus = STATUS_TABS.some((tab) => tab.id === statusParam)
    ? (statusParam as string)
    : "PENDING";
  const selectedId = searchParams.get("employer");
  const [toastMessage, setToastMessage] = useState("");

  const query = useInfiniteQuery({
    queryKey: adminKeys.employers(activeStatus),
    queryFn: ({ pageParam }) =>
      listEmployersForVerification({ status: activeStatus, cursor: pageParam ?? undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasMore ? (lastPage.pageInfo.nextCursor ?? undefined) : undefined,
  });

  const employers = query.data?.pages.flatMap((page) => page.items) ?? [];
  const lastPage = query.data?.pages.at(-1);
  const hasMore = Boolean(lastPage?.pageInfo.hasMore);

  /** Switches the queue tab and clears any open employer. */
  function handleStatusChange(status: string) {
    router.replace(`/admin/employers?status=${status}`, { scroll: false });
  }

  /** Opens one employer in the side panel. */
  function handleSelectEmployer(employerId: string) {
    router.replace(`/admin/employers?status=${activeStatus}&employer=${employerId}`, {
      scroll: false,
    });
  }

  /** Closes the panel and removes the employer from the address. */
  function handleClosePanel() {
    router.replace(`/admin/employers?status=${activeStatus}`, { scroll: false });
  }

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="DX CONNECT STAFF" title="Employers" />
      <Tabs
        tabs={STATUS_TABS}
        active={activeStatus}
        onChange={handleStatusChange}
        label="Employer verification status"
      />
      {query.isPending && <AdminListSkeleton />}
      {query.isError && (
        <AdminErrorState error={query.error} onRetry={() => void query.refetch()} />
      )}
      {query.data && employers.length === 0 && <AdminEmptyState />}
      {employers.length > 0 && (
        <>
          <div className="hidden sm:block">
            <Table>
              <thead>
                <TableRow>
                  <TableHeaderCell>Business</TableHeaderCell>
                  <TableHeaderCell>Location</TableHeaderCell>
                  <TableHeaderCell>Contact</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Documents</TableHeaderCell>
                  <TableHeaderCell>Updated</TableHeaderCell>
                </TableRow>
              </thead>
              <tbody>
                {employers.map((employer) => (
                  <EmployerTableRow
                    key={employer.id}
                    employer={employer}
                    onSelect={handleSelectEmployer}
                  />
                ))}
              </tbody>
            </Table>
          </div>
          <div className="grid gap-3 sm:hidden">
            {employers.map((employer) => (
              <button
                key={employer.id}
                type="button"
                onClick={() => handleSelectEmployer(employer.id)}
                className="grid gap-2 rounded-[20px] border border-border/70 bg-white p-4 text-left"
              >
                <span className="font-semibold">{employer.name}</span>
                <span className="text-sm text-secondary">
                  {employer.location ?? "—"} · {employer.documentCount} documents
                </span>
                <span className="flex items-center gap-2">
                  <StatusBadge
                    status={employer.suspendedAt ? "SUSPENDED" : employer.verificationStatus}
                  />
                  <span className="text-[13px] text-muted">{formatDate(employer.updatedAt)}</span>
                </span>
              </button>
            ))}
          </div>
          <LoadMore
            hasMore={hasMore}
            loading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
            shown={employers.length}
            total={lastPage?.pageInfo.total}
          />
        </>
      )}
      {selectedId && (
        <EmployerPanel
          employerId={selectedId}
          onClose={handleClosePanel}
          onDecided={setToastMessage}
        />
      )}
      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </div>
  );
}

/** Wraps the employers view in Suspense for its search parameters. */
export default function EmployersPageClient() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <EmployersView />
    </Suspense>
  );
}
