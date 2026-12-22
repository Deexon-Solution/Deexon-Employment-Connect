"use client";

import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { PublicShell } from "@/components/shells";

/** True when the browser could not load part of the site's code, usually after an update. */
function isStaleCode(error: Error) {
  return /ChunkLoadError|Loading chunk|dynamically imported module|Failed to load chunk/i.test(
    `${error.name} ${error.message}`,
  );
}

export default function ErrorPage({
  error,
}: {
  error: Error & { digest?: string };
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
    // After an update, reload once to fetch the new code; the flag stops a reload loop.
    if (isStaleCode(error) && !sessionStorage.getItem("dx-reloaded")) {
      sessionStorage.setItem("dx-reloaded", "1");
      window.location.reload();
    }
  }, [error]);

  /** A short line to quote when reporting the problem. */
  const detail = [error.name, error.message.slice(0, 160), error.digest && `ref ${error.digest}`]
    .filter(Boolean)
    .join(" · ");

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
          <p className="m-0 break-words font-mono text-[12px] text-on-dark-muted">{detail}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => window.location.reload()} variant="primary">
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
