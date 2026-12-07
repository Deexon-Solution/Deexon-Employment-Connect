"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";

/** Use to display a selected filter or a compact removable choice. */
export function Chip({
  children,
  variant = "outline",
  onRemove,
}: {
  children: ReactNode;
  variant?: "outline" | "selected" | "stay";
  onRemove?: () => void;
}) {
  const removeLabel =
    typeof children === "string" || typeof children === "number" ? String(children) : "filter";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-1.5 label-caps",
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
          className="grid size-11 shrink-0 place-items-center"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </span>
  );
}
