"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId, useState } from "react";

import { Bell, Menu } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { AccountMenu } from "@/components/layout/account-menu";
import { ThemeToggle } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { useDialog } from "@/hooks/use-dialog";
import { useAuth } from "@/services/auth";
import { getUnreadCount } from "@/services/seeker";
import { SeekerNavigation } from "@/app/seeker/seeker-navigation";

export function SeekerShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { data: unread = 0 } = useQuery({ queryKey: ["unread-count"], queryFn: getUnreadCount });
  const drawerTitleId = useId();
  const drawerRef = useDialog<HTMLElement>({ open, onClose: () => setOpen(false) });

  function signOutAndRedirect() {
    signOut();
    router.push("/sign-in");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-border",
          "bg-surface p-5 md:flex",
        )}
      >
        <SeekerNavigation
          user={user}
          path={path}
          onClose={() => setOpen(false)}
          onSignOut={signOutAndRedirect}
        />
      </aside>
      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-scrim md:hidden"
            onClick={() => setOpen(false)}
          />
          <aside
            ref={drawerRef}
            id="seeker-mobile-nav"
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={drawerTitleId}
            className={cn(
              "fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-border",
              "bg-surface p-5 md:hidden",
            )}
          >
            <h2 id={drawerTitleId} className="sr-only">
              Seeker navigation
            </h2>
            <SeekerNavigation
              user={user}
              path={path}
              onClose={() => setOpen(false)}
              onSignOut={signOutAndRedirect}
            />
          </aside>
        </>
      )}
      <div className="md:pl-72">
        <header
          className={cn(
            "sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border",
            "bg-surface/95 px-4 backdrop-blur sm:px-6",
          )}
        >
          <button
            type="button"
            className="rounded-lg p-2 md:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="seeker-mobile-nav"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <div className="ml-auto flex items-center gap-4">
            <Link href="/seeker/notifications" aria-label="Notifications" className="relative">
              <Bell className="size-5" aria-hidden="true" />
              {unread > 0 && (
                <span
                  className={cn(
                    "absolute -right-2 -top-2 rounded-full bg-accent px-1.5",
                    "text-[10px] text-accent-contrast",
                  )}
                >
                  {unread}
                </span>
              )}
            </Link>
            <ThemeToggle />
            <AccountMenu />
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
