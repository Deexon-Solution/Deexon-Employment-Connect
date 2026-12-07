"use client";

import "./globals.css";

import { RotateCcw } from "lucide-react";

import { cn } from "@/components/ui/cn";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground">
        <main className="grid min-h-screen place-items-center px-4 py-16">
          <div className="max-w-lg text-center">
            <p className="font-mono text-xs uppercase tracking-[.18em] text-danger">Error</p>
            <h1 className="mt-3 text-3xl">The application could not load</h1>
            <p className="mt-3 text-secondary">
              Something interrupted the page. Try again to reload the application.
            </p>
            <button
              type="button"
              onClick={reset}
              className={cn(
                "mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg",
                "bg-accent px-4 text-[13px] font-semibold uppercase tracking-[.08em]",
                "text-accent-contrast transition-colors hover:bg-accent-hover",
              )}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
