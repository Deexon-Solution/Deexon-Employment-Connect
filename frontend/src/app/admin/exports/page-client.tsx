"use client";

import { useState } from "react";

import { useMutation } from "@tanstack/react-query";

import { getAdminErrorMessage } from "@/components/admin/admin-format";
import { Button, Card, Field, Input, PageHeader, Toast } from "@/components/ui";
import { downloadExport } from "@/services/admin";
import type { ExportKind } from "@/types/admin";

/** Lists the CSV exports offered on this screen. */
const EXPORT_OPTIONS: { kind: ExportKind; title: string; description: string }[] = [
  {
    kind: "applications",
    title: "Applications",
    description: "Applications submitted in the selected period.",
  },
  {
    kind: "placements",
    title: "Placements",
    description: "Confirmed placements in the selected period.",
  },
  {
    kind: "admin-actions",
    title: "Admin action log",
    description: "Every staff action recorded in the selected period.",
  },
];

/** Renders date-range CSV download buttons for applications, placements and the action log. */
export default function ExportsPageClient() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [pendingKind, setPendingKind] = useState<ExportKind | null>(null);
  const [toastMessage, setToastMessage] = useState("");

  const mutation = useMutation({
    mutationFn: async (kind: ExportKind) => {
      setPendingKind(kind);
      await downloadExport(kind, {
        from: fromDate || undefined,
        to: toDate || undefined,
      });
    },
    onSuccess: () => {
      setPendingKind(null);
      setToastMessage("Download started.");
    },
    onError: () => {
      setPendingKind(null);
    },
  });

  const hasInvalidRange = Boolean(fromDate && toDate && fromDate > toDate);
  const errorMessage = mutation.isError
    ? getAdminErrorMessage(mutation.error)
    : hasInvalidRange
      ? "The start date must be on or before the end date."
      : "";

  /** Starts one CSV download for the selected date range. */
  function handleDownload(kind: ExportKind) {
    if (hasInvalidRange) {
      return;
    }
    mutation.mutate(kind);
  }

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="DX CONNECT STAFF" title="Exports" />
      <Card className="grid gap-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From" hint="Leave blank for the earliest records.">
            <Input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
            />
          </Field>
          <Field label="To" hint="Leave blank for the latest records.">
            <Input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
            />
          </Field>
        </div>
        {errorMessage && (
          <p role="alert" className="rounded-[14px] border border-danger bg-white px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        )}
        <div className="grid gap-3">
          {EXPORT_OPTIONS.map((option) => (
            <div
              key={option.kind}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-border/70 bg-surface p-4"
            >
              <div>
                <p className="font-semibold">{option.title}</p>
                <p className="text-sm text-secondary">{option.description}</p>
              </div>
              <Button
                variant="outline"
                loading={pendingKind === option.kind}
                disabled={hasInvalidRange || mutation.isPending}
                onClick={() => handleDownload(option.kind)}
              >
                Download CSV
              </Button>
            </div>
          ))}
        </div>
      </Card>
      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />
    </div>
  );
}
