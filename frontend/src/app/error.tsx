"use client";

import { Button, ButtonLink } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { PublicShell } from "@/components/shells";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div
          className={cn(
            "grid justify-items-start gap-4 rounded-[32px] bg-card p-10 text-left on-dark",
          )}
        >
          <p className="font-display text-[96px] leading-none text-[#d9c3a0]">500</p>
          <p className="font-display text-[32px] leading-none">Something went wrong</p>
          <p className="text-on-dark-muted">
            We could not load this page. Try again, or go home if the problem continues.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={reset} variant="primary">
              TRY AGAIN
            </Button>
            <ButtonLink href="/" variant="outline">
              GO HOME
            </ButtonLink>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
