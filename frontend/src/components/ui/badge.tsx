"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";

/** Use for a short category or emphasis label outside a status workflow. */
export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] bg-accent-soft text-accent-soft-text",
        className,
      )}
    >
      {children}
    </span>
  );
}

type StatusTone = "outline" | "gold" | "ink" | "success" | "neutral" | "dashed" | "danger";
type LegacyStatusTone = StatusTone | "info" | "warning";

const tones: Record<StatusTone, string> = {
  outline: "border border-border/80 bg-surface-raised text-ink",
  gold: "bg-accent-soft text-accent-soft-text",
  ink: "bg-ink text-white",
  success: "bg-[var(--tone-success-soft)] text-[var(--tone-success-text)]",
  neutral: "bg-[var(--tone-neutral-soft)] text-secondary",
  dashed: "border border-dashed border-muted text-secondary",
  danger: "bg-[var(--tone-danger-soft)] text-[var(--tone-danger-text)]",
};

const statusTones: Record<string, StatusTone> = {
  submitted: "outline",
  under_review: "outline",
  pending: "outline",
  pending_review: "outline",
  pending_moderation: "outline",
  not_submitted: "outline",
  draft: "outline",
  shortlisted: "gold",
  changes_requested: "gold",
  more_info_needed: "gold",
  needs_info: "gold",
  interview_scheduled: "ink",
  interview_completed: "ink",
  offer: "success",
  placement: "success",
  approved: "success",
  verified: "success",
  open: "success",
  visible: "success",
  rejected: "neutral",
  offer_declined: "neutral",
  declined: "neutral",
  closed: "neutral",
  hidden: "neutral",
  withdrawn: "dashed",
  suspended: "danger",
  removed: "danger",
  reported: "danger",
};

const statusLabels: Record<string, string> = {
  submitted: "Submitted",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  interview_scheduled: "Interview scheduled",
  interview_completed: "Interview completed",
  offer: "Offer",
  placement: "Placement",
  withdrawn: "Withdrawn",
  rejected: "Rejected",
  offer_declined: "Offer declined",
  draft: "Draft",
  pending_moderation: "Pending moderation",
  changes_requested: "Changes requested",
  approved: "Approved",
  closed: "Closed",
  open: "Open",
  not_submitted: "Not submitted",
  pending: "Pending",
  more_info_needed: "More info needed",
  suspended: "Suspended",
  verified: "Verified",
  visible: "Visible",
  reported: "Reported",
  hidden: "Hidden",
  removed: "Removed",
  pending_review: "Pending review",
  needs_info: "Needs info",
  declined: "Declined",
};

export function getStatusLabel(status: string) {
  const key = status.toLowerCase();
  return statusLabels[key] ?? status.replaceAll("_", " ");
}

/** Use to communicate an application, vacancy, or employer workflow status. */
export function StatusBadge({ status, tone }: { status: string; tone?: LegacyStatusTone }) {
  const key = status.toLowerCase();
  const resolvedTone = tone === "info" ? "outline" : tone === "warning" ? "gold" : tone;
  const appearance = resolvedTone ?? statusTones[key] ?? "neutral";

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-3 py-1.5 label-caps text-[11px] font-bold",
        tones[appearance],
      )}
    >
      {getStatusLabel(status)}
    </span>
  );
}
