"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChevronDown } from "lucide-react";
import { useTheme } from "next-themes";

import { ButtonLink } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { AccountMenuDialog } from "@/components/layout/account-menu-dialog";
import { roleDashboardHref } from "@/lib/auth-redirect";
import { useAuth } from "@/services/auth";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function AccountMenu() {
  const { user, isLoading, setActiveRole, signOut } = useAuth();
  const router = useRouter();
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const firstName = user?.seekerProfile?.fullName.split(" ")[0] ?? user?.email.split("@")[0] ?? "";
  const fullName = user?.seekerProfile?.fullName ?? firstName;
  const dashboard = roleDashboardHref(user?.activeRole);
  const menuLinks = [
    { label: "Dashboard", href: dashboard },
    ...(user?.activeRole === "seeker" ? [{ label: "My Profile", href: "/seeker/profile" }] : []),
  ];

  useEffect(() => {
    function closeOnOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function switchProfile() {
    if (!user) {
      return;
    }
    const next = user.activeRole === "seeker" ? "employer" : "seeker";
    setActiveRole(next);
    setOpen(false);
    router.push(next === "employer" ? "/employer" : "/seeker/dashboard");
  }

  function signOutAndRedirect() {
    signOut();
    setOpen(false);
    router.push("/");
  }

  if (isLoading) {
    return (
      <span
        role="status"
        aria-live="polite"
        className="inline-block h-10 w-24 animate-pulse rounded-lg bg-surface-sunken"
        aria-label="Restoring account"
      />
    );
  }
  if (!user) {
    return (
      <div className="flex items-center gap-3">
        <ButtonLink href="/sign-in" variant="outline">
          Sign in
        </ButtonLink>
        <ButtonLink href="/sign-up">Sign up</ButtonLink>
      </div>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-2 rounded-lg p-1.5 text-left",
          "hover:bg-surface-sunken",
        )}
      >
        <span
          className={cn(
            "grid size-9 place-items-center rounded-full bg-accent-soft",
            "font-semibold text-accent-soft-text",
          )}
        >
          {initials(fullName)}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold md:block">{firstName}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden="true" />
      </button>
      {open && (
        <AccountMenuDialog
          user={user}
          fullName={fullName}
          menuLinks={menuLinks}
          onClose={() => setOpen(false)}
          onSwitchProfile={switchProfile}
          onSignOut={signOutAndRedirect}
        />
      )}
      <span className="sr-only">Current theme: {theme}</span>
    </div>
  );
}
