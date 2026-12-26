"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";

/** Use to display a selected filter or a compact removable choice. */
export function Chip({
  children,
  variant = "outline",
  onRemove,
  compact = false,
}: {
  children: ReactNode;
  variant?: "outline" | "selected" | "stay";
  onRemove?: () => void;
  compact?: boolean;
}) {
  const removeLabel =
    typeof children === "string" || typeof children === "number" ? String(children) : "filter";

  return (
    <span
      className={cn(
        compact
          ? "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-body text-[11px] font-semibold uppercase tracking-[.08em]"
          : "inline-flex items-center gap-1 rounded-full px-3 py-1.5 label-caps",
        variant === "outline" && "border border-border bg-surface-raised text-ink",
        variant === "selected" && "bg-ink text-white",
        variant === "stay" && "bg-accent-soft text-accent-soft-text",
      )}
    >
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${removeLabel}`}
          onClick={onRemove}
          className={cn(
            "grid shrink-0 place-items-center",
            // Small to look at, with an invisible larger area so it is still easy to tap.
            "relative after:absolute after:-inset-2 after:content-['']",
            compact
              ? "size-6 text-[14px] leading-none"
              : "-my-1 -mr-1.5 size-7 text-[15px] leading-none",
          )}
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </span>
  );
}
