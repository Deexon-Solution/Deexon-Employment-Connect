"use client";

import type { ReactNode } from "react";

import { EmployerHeader } from "./employer-header";
import { EmployerLoading } from "./employer-loading";
import { useEmployerAccess } from "./use-employer-access";
import { PageEnter } from "@/components/motion";

type EmployerShellProps = {
  /** Workspace content to show only when the employer role is active. */
  children: ReactNode;
};

/** Keeps navigation visible while restoring the account without mounting gated content. */
export function EmployerShell({ children }: EmployerShellProps) {
  const { employerUser, onLeave } = useEmployerAccess();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main"
        className={
          "sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 " +
          "focus:z-[100] focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
        }
      >
        Skip to content
      </a>
      <EmployerHeader user={employerUser} onLeave={onLeave} />
      <main
        id="main"
        tabIndex={-1}
        className="container-page max-w-[1344px] pt-[44px] pb-16 max-sm:pt-7"
        aria-busy={!employerUser}
      >
        {employerUser ? (
          <PageEnter>{children}</PageEnter>
        ) : (
          <EmployerLoading label="Restoring your employer account" />
        )}
      </main>
    </div>
  );
}
