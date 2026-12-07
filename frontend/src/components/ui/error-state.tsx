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
      className={cn(
        "grid justify-items-center gap-3 rounded-xl border border-danger/30",
        "bg-danger/5 p-8 text-center",
      )}
    >
      <p className="flex items-center gap-2 text-danger">
        <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Retry
          </Button>
        )}
        <Link href="/contact" className="text-sm text-accent-text underline">
          Contact support
        </Link>
      </div>
    </div>
  );
}
