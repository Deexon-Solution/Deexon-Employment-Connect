"use client";

import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { Field, Select } from "@/components/ui";
import type { AdminReport } from "@/types/admin";

export type ReportKind = "reviews" | "listings";
export type ReportDialogMode = "resolve" | "dismiss";

/** Returns the resolution choices for one report kind. */
export function listResolveChoices(kind: ReportKind) {
  if (kind === "reviews") {
    return [
      { value: "hide", label: "Hide the review" },
      { value: "unhide", label: "Unhide the review" },
      { value: "none", label: "No action" },
    ];
  }
  return [
    { value: "take_down", label: "Take down the listing" },
    { value: "none", label: "No action" },
  ];
}

/** Renders the resolve or dismiss confirmation for one report. */
export function ReportDialog({
  report,
  kind,
  mode,
  resolveAction,
  isPending,
  error,
  onResolveActionChange,
  onClose,
  onConfirm,
}: {
  report: AdminReport;
  kind: ReportKind;
  mode: ReportDialogMode;
  resolveAction: string;
  isPending: boolean;
  error?: string;
  onResolveActionChange: (action: string) => void;
  onClose: () => void;
  onConfirm: (note: string) => void;
}) {
  return (
    <ConfirmActionDialog
      open
      title={mode === "dismiss" ? "Dismiss report" : "Resolve report"}
      description={
        mode === "dismiss"
          ? "This closes the report without changing the reported item."
          : `Reported item: ${report.item.title}. Choose what happens to it.`
      }
      confirmLabel={mode === "dismiss" ? "Dismiss" : "Resolve"}
      isDestructive={mode === "dismiss"}
      isPending={isPending}
      error={error}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      {mode === "resolve" && (
        <Field label="Resolution">
          <Select
            value={resolveAction}
            onChange={(event) => onResolveActionChange(event.target.value)}
          >
            {listResolveChoices(kind).map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </Select>
        </Field>
      )}
    </ConfirmActionDialog>
  );
}
