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
          ? "inline-flex items-center gap-1.5 px-2 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[.1em]"
          : "inline-flex items-center gap-1 px-2.5 py-1.5 label-caps",
        variant === "outline" && "border border-ink text-ink",
        variant === "selected" && "bg-ink text-white",
        variant === "stay" && "bg-accent text-ink",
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
            compact ? "size-6 text-[14px] leading-none" : "size-11",
          )}
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </span>
  );
}
