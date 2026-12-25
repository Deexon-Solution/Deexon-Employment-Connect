"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { Menu, X } from "lucide-react";

import { AccountMenu } from "@/components/layout/account-menu";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/components/ui/cn";

import { FloatingHeader } from "./floating-header";
import {
  MENU_BUTTON,
  MOBILE_LINK,
  MOBILE_LINK_ACTIVE,
  MOBILE_PANEL,
  NAV_PILL,
  NAV_PILL_ACTIVE,
  NAV_TRACK,
} from "./nav-styles";
import { AdminHeader } from "@/components/admin/admin-header";
import { EmployerHeader } from "@/components/employer/employer-header";
import { SeekerHeader } from "@/components/seeker/seeker-header";
import { useAuth } from "@/services/auth";

const links = [
  { label: "Find jobs", href: "/vacancies" },
  { label: "How it works", href: "/#about" },
  { label: "Safety", href: "/safety" },
  { label: "Employers", href: "/employers" },
];
const mobileFocusReturnKey = "dx-connect-public-menu-focus-return";

function isCurrentPage(pathname: string, href: string) {
  const path = href.split("#")[0];
  return path !== "/" && (pathname === path || pathname.startsWith(`${path}/`));
}

function HeaderLink({
  href,
  label,
  pathname,
  onClick,
  className,
}: {
  href: string;
  label: string;
  pathname: string;
  onClick?: () => void;
  className?: string;
}) {
  const current = isCurrentPage(pathname, href);

  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      onClick={onClick}
      className={cn(NAV_PILL, current && NAV_PILL_ACTIVE, className)}
    >
      {label}
    </Link>
  );
}

function HeaderLinkList({
  pathname,
  onClick,
  mobile = false,
}: {
  pathname: string;
  onClick?: () => void;
  mobile?: boolean;
}) {
  return links.map((link) => (
    <HeaderLink
      key={link.href}
      {...link}
      pathname={pathname}
      onClick={onClick}
      className={
        mobile
          ? cn(MOBILE_LINK, isCurrentPage(pathname, link.href) && MOBILE_LINK_ACTIVE)
          : undefined
      }
    />
  ));
}

function ActiveHeaderLinks({
  onClick,
  mobile = false,
}: {
  onClick?: () => void;
  mobile?: boolean;
}) {
  const pathname = usePathname() ?? "";
  return <HeaderLinkList pathname={pathname} onClick={onClick} mobile={mobile} />;
}

function RestoreFocusOnNavigation() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.sessionStorage.getItem(mobileFocusReturnKey) !== "true") {
      return;
    }

    const timer = window.setTimeout(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-controls="public-mobile-menu"]')
        ?.focus();
      window.sessionStorage.removeItem(mobileFocusReturnKey);
    }, 700);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}

/**
 * The top bar on shared pages (home, safety, help, public jobs and so on).
 * Signed-in people see their own menu; everyone else sees the public one.
 */
export function Header() {
  const { user } = useAuth();
  if (user?.activeRole === "admin" && user.roles.includes("admin")) {
    return <AdminHeader />;
  }
  if (user?.activeRole === "employer" && user.roles.includes("employer")) {
    return <EmployerHeader user={user} onLeave={() => undefined} />;
  }
  if (user?.roles.includes("seeker")) {
    return <SeekerHeader />;
  }
  return <PublicMenuHeader />;
}

/** The signed-out menu: public pages, sign in and sign up. */
function PublicMenuHeader() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  function closeMenu() {
    window.sessionStorage.setItem(mobileFocusReturnKey, "true");
    setOpen(false);
    menuButtonRef.current?.focus();
    window.setTimeout(() => {
      document
        .querySelector<HTMLButtonElement>('button[aria-controls="public-mobile-menu"]')
        ?.focus();
      window.sessionStorage.removeItem(mobileFocusReturnKey);
    }, 3000);
  }

  return (
    <FloatingHeader>
      <Suspense fallback={null}>
        <RestoreFocusOnNavigation />
      </Suspense>
      <div className="flex items-center gap-3 py-2 pl-5 pr-2 sm:pl-6">
        <div className="flex min-w-0 items-center gap-[18px]">
          <BrandLogo />
        </div>

        <nav aria-label="Main" className="ml-auto hidden items-center gap-2 min-[960px]:flex">
          <div className={NAV_TRACK}>
            <Suspense fallback={<HeaderLinkList pathname="" />}>
              <ActiveHeaderLinks />
            </Suspense>
          </div>
          {isLoading ? (
            <span
              role="status"
              aria-label="Restoring account"
              className="ml-2 inline-block h-10 w-24 animate-pulse rounded-full bg-surface-sunken"
            />
          ) : user ? (
            <div className="ml-1 pl-1">
              <AccountMenu />
            </div>
          ) : (
            <>
              <Link href="/sign-in" className={NAV_PILL}>
                Sign in
              </Link>
              <ButtonLink href="/sign-up" variant="primary" className="!min-h-11 !gap-[10px] !px-5">
                Sign up →
              </ButtonLink>
            </>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3 min-[960px]:hidden">
          {isLoading ? (
            <span
              role="status"
              aria-label="Restoring account"
              className="inline-block h-10 w-20 animate-pulse rounded-full bg-surface-sunken"
            />
          ) : !user ? (
            <ButtonLink
              href="/sign-up"
              variant="primary"
              className="hidden !min-h-11 !gap-[10px] !px-5 min-[520px]:inline-flex"
            >
              Sign up →
            </ButtonLink>
          ) : null}
          <button
            ref={menuButtonRef}
            type="button"
            className={MENU_BUTTON}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="public-mobile-menu"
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
        <nav id="public-mobile-menu" aria-label="Mobile main" className={MOBILE_PANEL}>
          <Suspense fallback={<HeaderLinkList pathname="" onClick={closeMenu} mobile />}>
            <ActiveHeaderLinks onClick={closeMenu} mobile />
          </Suspense>
          {isLoading ? (
            <span
              role="status"
              aria-label="Restoring account"
              className="m-3 inline-block h-10 w-24 animate-pulse rounded-full bg-surface-sunken"
            />
          ) : user ? (
            <div className="mt-1 border-t border-border/60 px-2 pt-3">
              <AccountMenu mode="mobile" onNavigate={closeMenu} />
            </div>
          ) : (
            <>
              <Link href="/sign-in" onClick={closeMenu} className={MOBILE_LINK}>
                Sign in
              </Link>
              <ButtonLink
                href="/sign-up"
                variant="primary"
                onClick={closeMenu}
                className="mx-2 mt-1 w-auto"
              >
                Sign up →
              </ButtonLink>
            </>
          )}
        </nav>
      )}
    </FloatingHeader>
  );
}
