"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Menu, X } from "lucide-react";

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
import { BrandLogo } from "@/components/layout/brand-logo";
import { AdminAccountMenu } from "@/components/admin/admin-account-menu";
import { ADMIN_LINKS, isCurrentAdminLink } from "@/components/admin/admin-nav-links";
import { Badge } from "@/components/ui";
import { cn } from "@/components/ui/cn";

/** Renders one admin top-bar link, underlined when it is the current page. */
function AdminNavLink({
  href,
  label,
  pathname,
  mobile = false,
  onNavigate,
}: {
  href: string;
  label: string;
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const isCurrent = isCurrentAdminLink(pathname, href);
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      onClick={onNavigate}
      className={
        mobile
          ? cn(MOBILE_LINK, isCurrent && MOBILE_LINK_ACTIVE)
          : cn(NAV_PILL, isCurrent && NAV_PILL_ACTIVE)
      }
    >
      {label}
    </Link>
  );
}

/** The admin top bar: admin pages and account. */
export function AdminHeader() {
  const pathname = usePathname() ?? "/admin";
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  /** Closes the mobile menu and returns focus to its button. */
  function handleCloseMenu() {
    setIsMenuOpen(false);
    menuButtonRef.current?.focus();
  }

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [isMenuOpen]);

  return (
    <FloatingHeader>
      <div className="flex items-center gap-3 py-2 pl-5 pr-2 sm:pl-6">
        <BrandLogo href="/admin" />
        <Badge className="shrink-0">Admin</Badge>
        <nav aria-label="Admin" className={cn(NAV_TRACK, "ml-auto hidden min-[960px]:flex")}>
          {ADMIN_LINKS.map((link) => (
            <AdminNavLink key={link.href} {...link} pathname={pathname} />
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 min-[960px]:ml-0">
          <div className="hidden min-[960px]:block">
            <AdminAccountMenu />
          </div>
          <button
            ref={menuButtonRef}
            type="button"
            className={cn(MENU_BUTTON, "min-[960px]:hidden")}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="admin-mobile-menu"
            onClick={() => setIsMenuOpen((value) => !value)}
          >
            {isMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      {isMenuOpen && (
        <nav id="admin-mobile-menu" aria-label="Mobile admin" className={MOBILE_PANEL}>
          {ADMIN_LINKS.map((link) => (
            <AdminNavLink
              key={link.href}
              {...link}
              pathname={pathname}
              mobile
              onNavigate={handleCloseMenu}
            />
          ))}
          <div className="mt-1 border-t border-border/60 px-2 pt-3">
            <AdminAccountMenu onNavigate={handleCloseMenu} />
          </div>
        </nav>
      )}
    </FloatingHeader>
  );
}
