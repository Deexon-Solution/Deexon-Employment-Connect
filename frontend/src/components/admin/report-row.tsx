"use client";

import { formatAdminStatus } from "@/components/admin/admin-format";
import { Button, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { AdminReport } from "@/types/admin";

/** Renders one report with its reported item, count and actions. */
export function ReportRow({
  report,
  canAct,
  onResolve,
  onDismiss,
}: {
  report: AdminReport;
  canAct: boolean;
  onResolve: (report: AdminReport) => void;
  onDismiss: (report: AdminReport) => void;
}) {
  return (
    <article className="grid gap-3 rounded-[20px] border border-border/70 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{report.item.title}</span>
        <StatusBadge status={report.status} />
        <span className="text-[13px] text-muted">
          Reported {report.reportCount} {report.reportCount === 1 ? "time" : "times"}
        </span>
      </div>
      <p className="text-sm text-secondary">
        {formatAdminStatus(report.reason)} · {formatDate(report.createdAt)}
      </p>
      {report.details && <p className="text-sm">{report.details}</p>}
      {canAct && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => onResolve(report)}>
            Resolve
          </Button>
          <Button variant="ghost" onClick={() => onDismiss(report)}>
            Dismiss
          </Button>
        </div>
      )}
    </article>
  );
}
