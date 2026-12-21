"use client";

import { useEffect } from "react";
import { AlertCircle, Check, X } from "lucide-react";
import { cn } from "./cn";

/** Use for brief confirmation or error feedback that should remain visible over the page. */
export function Toast({
  message,
  onDismiss,
  className,
  tone = "status",
  action,
}: {
  message?: string;
  onDismiss?: () => void;
  className?: string;
  tone?: "status" | "error";
  action?: { label: string; onClick: () => void };
}) {
  useEffect(() => {
    if (!message || !onDismiss || action) {
      return;
    }
    const timeout = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timeout);
  }, [action, message, onDismiss]);

  if (!message) {
    return null;
  }
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "panel-in fixed bottom-4 left-4 right-4 z-50 flex items-start gap-3 px-4 py-3 text-sm",
        "sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm",
        tone === "status"
          ? "rounded-2xl bg-ink text-on-dark shadow-panel"
          : "rounded-2xl border border-danger bg-white text-ink shadow-panel",
        className,
      )}
    >
      {tone === "status" ? (
        <Check className="size-4 shrink-0 text-accent" aria-hidden="true" />
      ) : (
        <AlertCircle className="size-4 shrink-0 text-danger" aria-hidden="true" />
      )}
      <p className="min-w-0 flex-1">{message}</p>
      {action && (
        <button
          type="button"
          className={cn(
            "min-h-11 shrink-0 label-caps",
            tone === "status" ? "text-accent" : "text-ink",
          )}
          onClick={action.onClick}
        >
          {action.label}
        </button>
      )}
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
