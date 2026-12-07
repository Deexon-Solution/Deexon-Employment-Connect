"use client";

import { X } from "lucide-react";
import { cn } from "./cn";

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
        "bg-surface-raised px-4 py-3 text-sm shadow-lg",
        className,
      )}
    >
      <p>{message}</p>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss notification"
          className="rounded p-1"
          onClick={onDismiss}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
