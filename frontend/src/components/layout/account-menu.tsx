"use client";

import Link from "next/link";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useAuth } from "@/services/auth";
import { Badge, ThemeToggle } from "@/components/ui";

const authLink = "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-[13px] font-semibold tracking-[.08em] uppercase";

function roleLabel(role: string) {
  return role === "seeker" ? "JOB SEEKER" : role.toUpperCase();
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function AccountMenu() {
  const { user, isLoading, setActiveRole, signOut } = useAuth();
  const router = useRouter();
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const firstName = user?.seekerProfile?.fullName.split(" ")[0] ?? user?.email.split("@")[0] ?? "";
  const fullName = user?.seekerProfile?.fullName ?? firstName;
  const dashboard = user?.activeRole === "admin" ? "/admin/approvals" : user?.activeRole === "employer" ? "/employer" : "/seeker/dashboard";
  const menuLinks = [
    { label: "Dashboard", href: dashboard },
    ...(user?.activeRole === "seeker" ? [{ label: "My Profile", href: "/seeker/profile" }] : []),
  ];

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutside);
    return () => document.removeEventListener("mousedown", closeOnOutside);
  }, [open]);
  useEffect(() => {
    if (open) itemRefs.current[activeIndex]?.focus();
  }, [activeIndex, open]);

  function onMenuKeyDown(event: React.KeyboardEvent) {
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % menuLinks.length);
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + menuLinks.length) % menuLinks.length);
    }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveIndex(event.key === "Home" ? 0 : menuLinks.length - 1);
    }
  }

  if (isLoading) return <span className="inline-block h-10 w-24 animate-pulse rounded-lg bg-surface-sunken" aria-label="Restoring account" />;
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/sign-in" className={`${authLink} border border-border hover:bg-surface-sunken`}>Sign in</Link>
        <Link href="/sign-up" className={`${authLink} bg-accent text-accent-contrast hover:bg-accent-hover`}>Sign up</Link>
      </div>
    );
  }

  return (
    <div ref={menuRef} className="relative" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={(event) => {
      if (open && event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        buttonRef.current?.focus();
      }
    }}>
      <button ref={buttonRef} type="button" aria-label={`Account for ${fullName}`} aria-expanded={open} onClick={() => { setOpen(!open); setActiveIndex(0); }} className="flex items-center gap-2 rounded-lg p-1.5 text-left hover:bg-surface-sunken">
        <span className="grid size-9 place-items-center rounded-full bg-accent-soft font-semibold text-accent-soft-text">{initials(fullName)}</span>
        <span className="hidden max-w-28 truncate text-sm font-semibold md:block">{firstName}</span>
        <ChevronDown className="size-4 text-muted" />
      </button>
      {open && <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-border bg-surface p-3">
        <div className="border-b border-border px-3 pb-3"><p className="font-semibold wrap-anywhere">{fullName}</p><p className="mt-1 text-base wrap-anywhere text-secondary">{user.email}</p><div className="mt-3 flex flex-wrap gap-2"><Badge>{roleLabel(user.activeRole)}</Badge>{!user.emailVerified && <span className="rounded-full bg-surface-sunken px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[.18em] text-secondary">Email not verified</span>}</div></div>
        <div className="grid gap-1 py-2">
          {menuLinks.map((item, index) => <Link key={item.href} ref={(element) => { itemRefs.current[index] = element; }} onFocus={() => setActiveIndex(index)} onKeyDown={onMenuKeyDown} href={item.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-[13px] font-semibold tracking-[.08em] uppercase hover:bg-surface-sunken">{item.label}</Link>)}
          {user.roles.includes("seeker") && user.roles.includes("employer") && <button className="flex items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-surface-sunken" onClick={() => { const next = user.activeRole === "seeker" ? "employer" : "seeker"; setActiveRole(next); setOpen(false); router.push(next === "employer" ? "/employer" : "/seeker/dashboard"); }}><UserRound className="size-4" /><span className="text-[13px] font-semibold tracking-[.08em] uppercase">Switch profile</span></button>}
          <div className="rounded-lg px-3 py-2"><p className="mb-2 font-mono text-xs font-medium uppercase tracking-[.18em] text-muted">Theme</p><ThemeToggle /></div>
          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-danger hover:bg-surface-sunken" onClick={() => { signOut(); setOpen(false); router.push("/"); }}><LogOut className="size-4" /><span className="text-[13px] font-semibold tracking-[.08em] uppercase">Sign out</span></button>
        </div>
      </div>}
      <span className="sr-only">Current theme: {theme}</span>
    </div>
  );
}
