"use client";

import { EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { getAdminErrorMessage } from "@/components/admin/admin-format";

/** Renders loading skeletons while an admin list is fetched. */
export function AdminListSkeleton({ rowCount = 4 }: { rowCount?: number }) {
  const rows = Array.from({ length: rowCount }, (_, index) => index);
  return (
    <div role="status" className="grid gap-3">
      <span className="sr-only">Loading</span>
      {rows.map((rowIndex) => (
        <Skeleton key={rowIndex} className="h-16 w-full" />
      ))}
    </div>
  );
}

/** Renders the shared empty queue state used across admin screens. */
export function AdminEmptyState() {
  return <EmptyState title="NOTHING WAITING" message="Nothing waiting. Good work." />;
}

/** Renders an admin error state with the API message and a retry action. */
export function AdminErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return <ErrorState message={getAdminErrorMessage(error)} onRetry={onRetry} />;
}
