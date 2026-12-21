"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef, useState } from "react";

import { Bell, Menu, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { AccountMenu } from "@/components/layout/account-menu";
import { BrandLogo } from "@/components/layout/brand-logo";
import { FloatingHeader } from "@/components/layout/floating-header";
import {
  MENU_BUTTON,
  MOBILE_LINK,
  MOBILE_LINK_ACTIVE,
  MOBILE_PANEL,
  NAV_PILL,
  NAV_PILL_ACTIVE,
  NAV_TRACK,
} from "@/components/layout/nav-styles";
import { cn } from "@/components/ui/cn";
import { getUnreadCount } from "@/services/seeker";
import { PageEnter } from "@/components/motion";

const links = [
  { label: "Dashboard", href: "/seeker/dashboard" },
  { label: "Find jobs", href: "/seeker/jobs" },
  { label: "Applications", href: "/seeker/applications" },
  { label: "Profile", href: "/seeker/profile" },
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
      className={
        mobile
          ? cn(MOBILE_LINK, current && MOBILE_LINK_ACTIVE)
          : cn(NAV_PILL, current && NAV_PILL_ACTIVE)
      }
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
      <FloatingHeader>
        <div className="flex items-center gap-4 py-2 pl-5 pr-2 sm:pl-6">
          <BrandLogo href="/seeker/dashboard" />

          <nav aria-label="Seeker" className={cn(NAV_TRACK, "ml-auto hidden min-[960px]:flex")}>
            <Suspense fallback={<SeekerLinkList pathname="" />}>
              <SeekerLinks />
            </Suspense>
          </nav>

          <div className="ml-auto flex items-center gap-2 min-[960px]:ml-0">
            <Link
              href="/seeker/notifications"
              aria-label={`Notifications, ${unread} unread`}
              className={cn(MENU_BUTTON, "relative")}
            >
              <Bell className="size-5" aria-hidden="true" />
              {unread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
                  {unread}
                </span>
              )}
            </Link>
            <div className="hidden pl-1 min-[960px]:block">
              <AccountMenu />
            </div>
            <button
              ref={menuButtonRef}
              type="button"
              className={cn(MENU_BUTTON, "min-[960px]:hidden")}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="seeker-mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {open && (
          <nav id="seeker-mobile-menu" aria-label="Mobile seeker" className={MOBILE_PANEL}>
            <Suspense fallback={<SeekerLinkList pathname="" onClick={closeMenu} mobile />}>
              <SeekerLinks onClick={closeMenu} mobile />
            </Suspense>
            <div className="mt-1 border-t border-border/60 px-2 pt-3">
              <AccountMenu mode="mobile" onNavigate={closeMenu} />
            </div>
          </nav>
        )}
      </FloatingHeader>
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
