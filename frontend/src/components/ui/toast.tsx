"use client";

import { AlertCircle, X } from "lucide-react";
import { cn } from "./cn";

/** Use for brief confirmation or error feedback that should remain visible over the page. */
export function Toast({
  message,
  onDismiss,
  className,
  tone = "status",
}: {
  message?: string;
  onDismiss?: () => void;
  className?: string;
  tone?: "status" | "error";
}) {
  if (!message) {
    return null;
  }
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "fixed bottom-4 right-4 z-50 flex max-w-sm items-start gap-3 rounded-lg",
        "bg-surface-raised px-4 py-3 text-sm shadow-stack",
        className,
      )}
    >
      {tone === "error" && (
        <AlertCircle className="size-4 shrink-0 text-danger" aria-hidden="true" />
      )}
      <p>{message}</p>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss notification"
          className="grid size-11 shrink-0 place-items-center"
          onClick={onDismiss}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
