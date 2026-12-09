"use client";

import "./globals.css";

import Link from "next/link";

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
            <p className="label-caps text-danger">Error</p>
            <h1 className="mt-3 font-display text-[32px] uppercase leading-none">
              SOMETHING WENT WRONG
            </h1>
            <p className="mt-3 text-secondary">
              Something interrupted the page. Try again to reload the application.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={reset}
                className={cn(
                  "min-h-[50px] px-5 label-caps",
                  "bg-ink text-white hover:bg-[#2E2E31]",
                )}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                TRY AGAIN
              </button>
              <Link
                href="/"
                className="min-h-[50px] px-5 border border-ink text-ink hover:bg-ink hover:text-white label-caps"
              >
                GO HOME
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
