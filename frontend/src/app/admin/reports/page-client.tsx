"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ReportRow } from "@/components/admin/report-row";
import {
  ReportDialog,
  listResolveChoices,
  type ReportDialogMode,
} from "@/components/admin/report-dialog";
import { getAdminErrorMessage } from "@/components/admin/admin-format";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminListSkeleton,
} from "@/components/admin/list-states";
import {
  LoadMore,
  PageHeader,
  Skeleton,
  Tabs,
  Toast,
} from "@/components/ui";
import {
  adminKeys,
  dismissListingReport,
  dismissReviewReport,
  invalidateAdmin,
  listListingReports,
  listReviewReports,
  resolveListingReport,
  resolveReviewReport,
} from "@/services/admin";
import type { AdminReport } from "@/types/admin";

type ReportKind = "reviews" | "listings";

/** Lists the report kinds available as tabs. */
const KIND_TABS = [
  { id: "reviews", label: "REVIEW REPORTS" },
  { id: "listings", label: "LISTING REPORTS" },
];

/** Lists report statuses available as filter tabs, open first. */
const STATUS_TABS = [
  { id: "OPEN", label: "OPEN" },
  { id: "RESOLVED", label: "RESOLVED" },
  { id: "DISMISSED", label: "DISMISSED" },
];

/** Renders review and listing report queues with resolve and dismiss actions. */
function ReportsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const kindParam = searchParams.get("kind");
  const activeKind: ReportKind = kindParam === "listings" ? "listings" : "reviews";
  const statusParam = searchParams.get("status");
  const activeStatus = STATUS_TABS.some((tab) => tab.id === statusParam)
    ? (statusParam as string)
    : "OPEN";
  const [selectedReport, setSelectedReport] = useState<AdminReport | null>(null);
  const [dialogMode, setDialogMode] = useState<ReportDialogMode>("resolve");
  const [resolveAction, setResolveAction] = useState("none");
  const [toastMessage, setToastMessage] = useState("");

  const queryKey =
    activeKind === "reviews"
      ? adminKeys.reviewReports(activeStatus)
      : adminKeys.listingReports(activeStatus);
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => {
      const options = { status: activeStatus, cursor: pageParam ?? undefined };
      return activeKind === "reviews" ? listReviewReports(options) : listListingReports(options);
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.pageInfo.hasMore ? (lastPage.pageInfo.nextCursor ?? undefined) : undefined,
  });

  const mutation = useMutation({
    mutationFn: async (note: string) => {
      if (!selectedReport) {
        return;
      }
      if (dialogMode === "dismiss") {
        return activeKind === "reviews"
          ? dismissReviewReport(selectedReport.id, note)
          : dismissListingReport(selectedReport.id, note);
      }
      return activeKind === "reviews"
        ? resolveReviewReport(selectedReport.id, resolveAction, note)
        : resolveListingReport(selectedReport.id, resolveAction, note);
    },
    onSuccess: async () => {
      await invalidateAdmin(queryClient, [
        adminKeys.reviewReports(activeStatus),
        adminKeys.listingReports(activeStatus),
        adminKeys.jobs,
      ]);
      setSelectedReport(null);
      setToastMessage(dialogMode === "dismiss" ? "Report dismissed." : "Report resolved.");
    },
  });

  const reports = query.data?.pages.flatMap((page) => page.items) ?? [];
  const lastPage = query.data?.pages.at(-1);
  const canAct = activeStatus === "OPEN";

  /** Switches the report kind tab. */
  function handleKindChange(kind: string) {
    router.replace(`/admin/reports?kind=${kind}&status=${activeStatus}`, { scroll: false });
  }

  /** Switches the report status filter tab. */
  function handleStatusChange(status: string) {
    router.replace(`/admin/reports?kind=${activeKind}&status=${status}`, { scroll: false });
  }

  /** Opens the resolve dialog with a safe default choice. */
  function handleOpenResolve(report: AdminReport) {
    setResolveAction(listResolveChoices(activeKind).at(-1)?.value ?? "none");
    setDialogMode("resolve");
    setSelectedReport(report);
  }

  /** Opens the dismiss dialog for one report. */
  function handleOpenDismiss(report: AdminReport) {
    setDialogMode("dismiss");
    setSelectedReport(report);
  }

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="DX CONNECT STAFF" title="REPORTS" />
      <Tabs tabs={KIND_TABS} active={activeKind} onChange={handleKindChange} label="Report type" />
      <Tabs
        tabs={STATUS_TABS}
        active={activeStatus}
        onChange={handleStatusChange}
        label="Report status"
      />
      {query.isPending && <AdminListSkeleton />}
      {query.isError && (
        <AdminErrorState error={query.error} onRetry={() => void query.refetch()} />
      )}
      {query.data && reports.length === 0 && <AdminEmptyState />}
      {reports.length > 0 && (
        <>
          <div className="grid gap-3">
            {reports.map((report) => (
              <ReportRow
                key={report.id}
                report={report}
                canAct={canAct}
                onResolve={handleOpenResolve}
                onDismiss={handleOpenDismiss}
              />
            ))}
          </div>
          <LoadMore
            hasMore={Boolean(lastPage?.pageInfo.hasMore)}
            loading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}
            shown={reports.length}
            total={lastPage?.pageInfo.total}
          />
        </>
      )}
      {selectedReport && (
        <ReportDialog
          report={selectedReport}
          kind={activeKind}
          mode={dialogMode}
          resolveAction={resolveAction}
          isPending={mutation.isPending}
          error={mutation.isError ? getAdminErrorMessage(mutation.error) : undefined}
          onResolveActionChange={setResolveAction}
          onClose={() => setSelectedReport(null)}
          onConfirm={(note) => mutation.mutate(note)}
        />
      )}
      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </div>
  );
}

/** Wraps the reports view in Suspense for its search parameters. */
export default function ReportsPageClient() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <ReportsView />
    </Suspense>
  );
}
