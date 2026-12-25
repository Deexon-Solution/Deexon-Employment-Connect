"use client";

import { PageEnter } from "@/components/motion";
import { SeekerHeader } from "@/components/seeker/seeker-header";

export function SeekerShell({
  children,
  loading = false,
}: {
  children: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:not-sr-only focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to content
      </a>
      <SeekerHeader />
      <main
        id="main"
        className="container-page pt-[44px] pb-16 max-[639px]:pt-7"
        aria-busy={loading}
      >
        <PageEnter>{children}</PageEnter>
      </main>
    </div>
  );
}
