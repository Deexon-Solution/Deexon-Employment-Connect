"use client";

import { AdminHeader } from "@/components/admin/admin-header";
import { PageEnter } from "@/components/motion";

/** Renders the admin top bar and page container shared by every admin screen. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main"
        className={
          "sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:not-sr-only " +
          "focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
        }
      >
        Skip to content
      </a>
      <AdminHeader />
      <main id="main" className="container-page pb-16 pt-[44px] max-[639px]:pt-7">
        <PageEnter>{children}</PageEnter>
      </main>
    </div>
  );
}
