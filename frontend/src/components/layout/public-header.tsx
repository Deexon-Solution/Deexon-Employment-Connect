"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { Menu } from "lucide-react";

import { AccountMenu } from "@/components/layout/account-menu";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { useAuth } from "@/services/auth";

const links = [
  { label: "FIND JOBS", href: "/vacancies" },
  { label: "HOW IT WORKS", href: "/#about" },
  { label: "SAFETY", href: "/safety" },
  { label: "EMPLOYERS", href: "/employers" },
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
      className={cn(
        "flex min-h-11 items-center border-l border-border px-[18px] label-caps text-secondary",
        "hover:text-ink",
        current && "text-ink underline underline-offset-[6px]",
        className,
      )}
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
          ? "min-h-0 border-l-0 border-b border-border px-5 py-4 !text-[13px] font-semibold !tracking-[.12em]"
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

export function Header() {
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
    <header className="w-full border-b border-border bg-background">
      <Suspense fallback={null}>
        <RestoreFocusOnNavigation />
      </Suspense>
      <div className="container-page flex items-center gap-[18px] py-4">
        <div className="flex min-w-0 items-center gap-[18px]">
          <BrandLogo />
          <div className="hidden border-l border-border pl-[14px] text-[10px] leading-[1.5] tracking-[.14em] text-secondary min-[1100px]:block">
            JOBS · ACCOMMODATION
            <br />
            VERIFIED EMPLOYERS
          </div>
        </div>

        <nav aria-label="Main" className="ml-auto hidden items-center min-[960px]:flex">
          <Suspense fallback={<HeaderLinkList pathname="" />}>
            <ActiveHeaderLinks />
          </Suspense>
          {isLoading ? (
            <span
              role="status"
              aria-label="Restoring account"
              className="ml-[18px] inline-block h-10 w-24 animate-pulse bg-surface-sunken"
            />
          ) : user ? (
            <div className="ml-[18px] border-l border-border pl-[18px]">
              <AccountMenu />
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="flex min-h-11 items-center border-l border-border px-[18px] label-caps text-secondary hover:text-ink"
              >
                SIGN IN
              </Link>
              <ButtonLink
                href="/sign-up"
                variant="primary"
                className="!min-h-11 !gap-[10px] !px-[18px]"
              >
                SIGN UP →
              </ButtonLink>
            </>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3 min-[960px]:hidden">
          {isLoading ? (
            <span
              role="status"
              aria-label="Restoring account"
              className="inline-block h-10 w-20 animate-pulse bg-surface-sunken"
            />
          ) : !user ? (
            <ButtonLink
              href="/sign-up"
              variant="primary"
              className="hidden !min-h-11 !gap-[10px] !px-[18px] min-[520px]:inline-flex"
            >
              SIGN UP →
            </ButtonLink>
          ) : null}
          <button
            ref={menuButtonRef}
            type="button"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-border bg-surface-raised"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="public-mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="public-mobile-menu"
          aria-label="Mobile main"
          className="menu-in border-t border-border bg-surface min-[960px]:hidden"
        >
          <Suspense fallback={<HeaderLinkList pathname="" onClick={closeMenu} mobile />}>
            <ActiveHeaderLinks onClick={closeMenu} mobile />
          </Suspense>
          {isLoading ? (
            <span
              role="status"
              aria-label="Restoring account"
              className="m-5 inline-block h-10 w-24 animate-pulse bg-surface-sunken"
            />
          ) : user ? (
            <div className="border-b border-border px-5 py-3">
              <AccountMenu mode="mobile" onNavigate={closeMenu} />
            </div>
          ) : (
            <>
              <Link
                href="/sign-in"
                onClick={closeMenu}
                className="block border-b border-border px-5 py-4 text-[13px] font-semibold tracking-[.12em]"
              >
                SIGN IN
              </Link>
              <ButtonLink
                href="/sign-up"
                variant="primary"
                onClick={closeMenu}
                className="flex w-full justify-start px-5 py-4 !text-[13px] font-semibold !tracking-[.12em]"
              >
                SIGN UP →
              </ButtonLink>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
