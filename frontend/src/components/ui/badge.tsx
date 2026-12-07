"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[11px]",
        "tracking-[.08em] text-accent-soft-text",
        className,
      )}
    >
      {children}
    </span>
  );
}
const tones: Record<string, string> = {
  neutral: "bg-[var(--tone-neutral-soft)] text-[var(--tone-neutral-text)]",
  info: "bg-[var(--tone-info-soft)] text-[var(--tone-info-text)]",
  gold: "bg-[var(--tone-gold-soft)] text-[var(--tone-gold-text)]",
  success: "bg-[var(--tone-success-soft)] text-[var(--tone-success-text)]",
  warning: "bg-[var(--tone-warning-soft)] text-[var(--tone-warning-text)]",
  danger: "bg-[var(--tone-danger-soft)] text-[var(--tone-danger-text)]",
};
const statusTones: Record<string, keyof typeof tones> = {
  submitted: "neutral",
  under_review: "info",
  shortlisted: "gold",
  interview_scheduled: "gold",
  interview_completed: "gold",
  offer: "gold",
  placement: "success",
  withdrawn: "neutral",
  rejected: "danger",
  offer_declined: "danger",
  draft: "neutral",
  pending_moderation: "info",
  changes_requested: "warning",
  approved: "success",
  closed: "neutral",
  open: "success",
  not_submitted: "neutral",
  pending: "warning",
  more_info_needed: "warning",
  suspended: "danger",
  verified: "success",
  visible: "success",
  reported: "warning",
  hidden: "neutral",
  removed: "danger",
  pending_review: "warning",
  needs_info: "info",
  declined: "danger",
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
export function StatusBadge({ status, tone }: { status: string; tone?: keyof typeof tones }) {
  const key = status.toLowerCase();
  const resolvedTone = tone ?? statusTones[key] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 font-mono text-[11px] tracking-[.08em]",
        tones[resolvedTone],
      )}
    >
      {getStatusLabel(status)}
    </span>
  );
}
