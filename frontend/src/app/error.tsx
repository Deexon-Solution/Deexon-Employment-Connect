"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="max-w-lg text-center">
        <p className="font-mono text-xs uppercase tracking-[.18em] text-danger">Error</p>
        <h1 className="mt-3 text-3xl">Something went wrong</h1>
        <p className="mt-3 text-secondary">
          We could not load this page. Try again, or return to the previous page if the problem
          continues.
        </p>
        <Button className="mt-6" onClick={reset}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    </main>
  );
}
