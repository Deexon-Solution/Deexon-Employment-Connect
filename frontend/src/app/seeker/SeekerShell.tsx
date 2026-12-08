"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef, useState } from "react";

import { Bell, Menu } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { AccountMenu } from "@/components/layout/account-menu";
import { BrandLogo } from "@/components/layout/brand-logo";
import { cn } from "@/components/ui/cn";
import { getUnreadCount } from "@/services/seeker";

const links = [
  { label: "DASHBOARD", href: "/seeker/dashboard" },
  { label: "FIND JOBS", href: "/seeker/jobs" },
  { label: "APPLICATIONS", href: "/seeker/applications" },
  { label: "PROFILE", href: "/seeker/profile" },
];

function SeekerLink({
  href,
  label,
  pathname,
  onClick,
  mobile = false,
}: {
  href: string;
  label: string;
  pathname: string;
  onClick?: () => void;
  mobile?: boolean;
}) {
  const current = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center border-l border-border px-[18px] label-caps text-secondary",
        "hover:text-ink",
        current && "text-ink underline underline-offset-[6px]",
        mobile &&
          "min-h-0 border-l-0 border-b border-border px-5 py-4 !text-[13px] !tracking-[.12em]",
      )}
    >
      {label}
    </Link>
  );
}

function SeekerLinkList({
  pathname,
  onClick,
  mobile = false,
}: {
  pathname: string;
  onClick?: () => void;
  mobile?: boolean;
}) {
  return links.map((link) => (
    <SeekerLink key={link.href} {...link} pathname={pathname} onClick={onClick} mobile={mobile} />
  ));
}

function SeekerLinks({ onClick, mobile = false }: { onClick?: () => void; mobile?: boolean }) {
  const pathname = usePathname() ?? "";
  return <SeekerLinkList pathname={pathname} onClick={onClick} mobile={mobile} />;
}

export function SeekerShell({
  children,
  loading = false,
}: {
  children: React.ReactNode;
  loading?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { data: unread = 0 } = useQuery({ queryKey: ["unread-count"], queryFn: getUnreadCount });
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setOpen(false);
    menuButtonRef.current?.focus();
    window.setTimeout(() => {
      menuButtonRef.current?.focus();
    }, 500);
  }

  return (
    <div
      className="min-h-screen bg-background text-foreground"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          menuButtonRef.current?.focus();
        }
      }}
    >
      <a
        href="#main"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:not-sr-only focus:bg-ink focus:px-4 focus:py-3 focus:text-white"
      >
        Skip to content
      </a>
      <header className="border-b border-border bg-background">
        <div className="container-page flex items-center gap-[18px] py-4">
          <BrandLogo href="/seeker/dashboard" />

          <nav aria-label="Seeker" className="hidden items-center min-[960px]:flex">
            <Suspense fallback={<SeekerLinkList pathname="" />}>
              <SeekerLinks />
            </Suspense>
          </nav>

          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/seeker/notifications"
              aria-label={`Notifications, ${unread} unread`}
              className="relative grid size-11 shrink-0 place-items-center"
            >
              <Bell className="size-5" aria-hidden="true" />
              {unread > 0 && (
                <span className="absolute right-0 top-0 grid min-h-[18px] min-w-[18px] place-items-center bg-accent px-1 text-[11px] font-bold text-ink">
                  {unread}
                </span>
              )}
            </Link>
            <div className="hidden border-l border-border pl-[18px] min-[960px]:block">
              <AccountMenu />
            </div>
            {loading ? (
              <span
                role="status"
                aria-label="Restoring account"
                className="inline-block h-10 w-10 animate-pulse bg-surface-sunken min-[960px]:hidden"
              />
            ) : (
              <div className="border-l border-border pl-3 min-[960px]:hidden">
                <AccountMenu />
              </div>
            )}
            <button
              ref={menuButtonRef}
              type="button"
              className="grid size-11 shrink-0 place-items-center border border-ink min-[960px]:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="seeker-mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="seeker-mobile-menu"
            aria-label="Mobile seeker"
            className="border-t border-border bg-surface min-[960px]:hidden"
          >
            <Suspense fallback={<SeekerLinkList pathname="" onClick={closeMenu} mobile />}>
              <SeekerLinks onClick={closeMenu} mobile />
            </Suspense>
            <div className="border-b border-border px-5 py-3">
              <AccountMenu mode="mobile" onNavigate={closeMenu} />
            </div>
          </nav>
        )}
      </header>
      <main
        id="main"
        className="container-page pt-[44px] pb-16 max-[639px]:pt-7"
        aria-busy={loading}
      >
        {children}
      </main>
    </div>
  );
}
