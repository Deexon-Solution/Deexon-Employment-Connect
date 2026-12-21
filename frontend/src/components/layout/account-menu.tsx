"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ChevronDown } from "lucide-react";

import { AccountMenuDialog } from "@/components/layout/account-menu-dialog";
import { Avatar } from "@/components/ui";
import { useAuth } from "@/services/auth";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function shortName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) {
    return parts[0] ?? "";
  }
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function AccountMenu({
  mode = "dropdown",
  onNavigate,
}: {
  mode?: "dropdown" | "mobile";
  onNavigate?: () => void;
}) {
  const { user, isLoading, setActiveRole, signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const fullName = user?.seekerProfile?.fullName ?? user?.email.split("@")[0] ?? "";

  useEffect(() => {
    if (!open) {
      return;
    }

    const firstItem = menuRef.current?.querySelector<HTMLElement>("a, button");
    firstItem?.focus({ preventScroll: true });

    function closeOnOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [open]);

  function switchProfile() {
    if (!user) {
      return;
    }
    const next = user.activeRole === "seeker" ? "employer" : "seeker";
    setActiveRole(next);
    setOpen(false);
    onNavigate?.();
    router.push(next === "employer" ? "/employer" : "/seeker/dashboard");
  }

  function signOutAndRedirect() {
    signOut();
    setOpen(false);
    onNavigate?.();
    router.push("/");
  }

  if (isLoading) {
    return (
      <span
        role="status"
        aria-live="polite"
        aria-label="Restoring account"
        className="inline-block h-10 w-24 animate-pulse bg-surface-sunken"
      />
    );
  }
  if (!user) {
    return null;
  }

  const commonProps = {
    user,
    fullName,
    onClose: () => setOpen(false),
    onNavigate,
    onSwitchProfile: switchProfile,
    onSignOut: signOutAndRedirect,
  };

  if (mode === "mobile") {
    return <AccountMenuDialog {...commonProps} mode="mobile" />;
  }

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-[10px] text-left"
      >
        <Avatar initials={initials(fullName)} size={32} alt={`${fullName} initials`} />
        <span className="hidden max-w-32 truncate text-[13.5px] font-semibold min-[960px]:block">
          {shortName(fullName)}
        </span>
        <ChevronDown className="size-[14px]" aria-hidden="true" />
      </button>
      {open && (
        <div ref={menuRef}>
          <AccountMenuDialog {...commonProps} mode="dropdown" />
        </div>
      )}
    </div>
  );
}
