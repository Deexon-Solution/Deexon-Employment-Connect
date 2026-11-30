"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useTheme } from "next-themes";
import { Badge, ButtonLink, ThemeToggle } from "@/components/ui";
import { roleDashboardHref } from "@/lib/auth-redirect";
import { useAuth } from "@/services/auth";
import type { Role, User } from "@/types";

const roleLabels: Record<Role, string> = {
  seeker: "Job seeker",
  employer: "Employer",
  admin: "Admin",
};
const actionClass = "rounded-lg px-3 py-2 text-left hover:bg-surface-sunken";
const actionLabel = "text-[13px] font-semibold uppercase tracking-[.08em]";

function DashboardLinks({ role, close }: { role: Role; close: () => void }) {
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const links = [{ label: "Dashboard", href: roleDashboardHref(role) }];
  if (role === "seeker") {
    links.push({ label: "My Profile", href: "/seeker/profile" });
  }

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  function navigate(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    const last = links.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target !== undefined) {
      event.preventDefault();
      refs.current[target]?.focus();
    }
  }

  return links.map(({ label, href }, index) => (
    <Link
      key={href}
      ref={(element) => {
        refs.current[index] = element;
      }}
      href={href}
      onNavigate={close}
      onKeyDown={(event) => navigate(event, index)}
      className={`${actionClass} ${actionLabel}`}
    >
      {label}
    </Link>
  ));
}

function AccountPanel({
  user,
  fullName,
  close,
}: {
  user: User;
  fullName: string;
  close: () => void;
}) {
  const { setActiveRole, signOut } = useAuth();
  const router = useRouter();

  function switchProfile() {
    const next = user.activeRole === "seeker" ? "employer" : "seeker";
    setActiveRole(next);
    close();
    router.push(roleDashboardHref(next));
  }

  return (
    <div
      role="dialog"
      aria-label="Account menu"
      className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-border
        bg-surface p-3 shadow-xl"
    >
      <div className="border-b border-border px-3 pb-3">
        <p className="font-semibold wrap-anywhere">{fullName}</p>
        <p className="mt-1 text-base wrap-anywhere text-secondary">{user.email}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>{roleLabels[user.activeRole]}</Badge>
          {!user.emailVerified && (
            <span
              className="rounded-full bg-surface-sunken px-2.5 py-1 font-mono text-[11px]
              font-medium uppercase tracking-[.18em] text-secondary"
            >
              Email not verified
            </span>
          )}
        </div>
      </div>
      <div className="grid gap-1 py-2">
        <DashboardLinks role={user.activeRole} close={close} />
        {user.roles.includes("seeker") && user.roles.includes("employer") && (
          <button
            type="button"
            className={`${actionClass} flex items-center gap-2`}
            onClick={switchProfile}
          >
            <UserRound className="size-4" aria-hidden="true" />
            <span className={actionLabel}>Switch profile</span>
          </button>
        )}
        <div className="rounded-lg px-3 py-2">
          <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[.18em] text-muted">
            Theme
          </p>
          <ThemeToggle />
        </div>
        <button
          type="button"
          className={`${actionClass} flex items-center gap-2 text-danger`}
          onClick={() => {
            signOut();
            close();
            router.push("/");
          }}
        >
          <LogOut className="size-4" aria-hidden="true" />
          <span className={actionLabel}>Sign out</span>
        </button>
      </div>
    </div>
  );
}

export function AccountMenu() {
  const { user, isLoading } = useAuth();
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    function closeOnOutside(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [open]);

  if (isLoading) {
    return (
      <span
        role="status"
        aria-live="polite"
        aria-label="Restoring account"
        className="inline-block h-10 w-24 animate-pulse rounded-lg bg-surface-sunken"
      />
    );
  }
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <ButtonLink href="/sign-in" variant="outline">
          Sign in
        </ButtonLink>
        <ButtonLink href="/sign-up">Sign up</ButtonLink>
      </div>
    );
  }

  const fullName = user.seekerProfile?.fullName ?? user.email.split("@")[0];
  const names = fullName.trim().split(/\s+/);
  const initials = names
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div
      ref={menuRef}
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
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
        aria-label={`Account for ${fullName}`}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg p-1.5 text-left hover:bg-surface-sunken"
      >
        <span
          className="grid size-9 place-items-center rounded-full bg-accent-soft
          font-semibold text-accent-soft-text"
        >
          {initials}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold md:block">{names[0]}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden="true" />
      </button>
      {open && <AccountPanel user={user} fullName={fullName} close={() => setOpen(false)} />}
      <span className="sr-only">Current theme: {theme}</span>
    </div>
  );
}
