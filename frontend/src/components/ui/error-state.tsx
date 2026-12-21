"use client";

import Link from "next/link";

import { AlertCircle, RotateCcw } from "lucide-react";

import { Button } from "./button";
import { cn } from "./cn";

/** Use to explain a failed page action and offer a retry or support route. */
export function ErrorState({
  onRetry,
  message = "Something went wrong. Please try again.",
}: {
  onRetry?: () => void;
  message?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "grid justify-items-start gap-4 rounded-[22px] border border-[var(--tone-danger-soft)] bg-white p-5 shadow-card",
      )}
    >
      <p className="flex items-start gap-2 text-ink">
        <AlertCircle className="size-4 shrink-0 text-danger" aria-hidden="true" />
        <span>{message}</span>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Retry
          </Button>
        )}
        <Link
          href="/contact"
          className="min-h-11 inline-flex items-center text-sm text-ink underline"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}
