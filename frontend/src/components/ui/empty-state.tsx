"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";
import { toSentenceCase } from "./title-case";

/** Use when a valid list or view has no content to display. */
export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div
      data-reveal=""
      className={cn(
        "grid justify-items-start gap-3 rounded-[22px] border border-dashed border-[#cfc7ba] bg-surface px-6 py-8",
      )}
    >
      <p className="font-display text-[28px] leading-tight">{toSentenceCase(title)}</p>
      {message && <p className="text-sm text-secondary">{message}</p>}
      {action}
    </div>
  );
}
