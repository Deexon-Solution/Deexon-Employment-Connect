"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";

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
    <div className={cn("grid justify-items-start gap-3 border border-border px-[22px] py-7")}>
      <p className="font-display text-[28px] uppercase leading-none">{title}</p>
      {message && <p className="text-sm text-secondary">{message}</p>}
      {action}
    </div>
  );
}
