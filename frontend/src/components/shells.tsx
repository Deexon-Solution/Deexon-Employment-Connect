"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { AccountMenu } from "@/components/layout/account-menu";
import { ThemeToggle } from "@/components/ui";

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-4 sm:px-6">
        <Link href="/" className="font-display text-xl font-extrabold">Deexon</Link>
        <nav className="hidden items-center gap-5 md:flex">
          <Link href="/vacancies" className="text-sm text-secondary hover:text-foreground">Find Jobs</Link>
          <Link href="/safety" className="text-sm text-secondary hover:text-foreground">Safety</Link>
          <Link href="/help" className="text-sm text-secondary hover:text-foreground">Help</Link>
          <AccountMenu />
        </nav>
        <button className="rounded-lg p-2 md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && <nav className="grid gap-4 border-t border-border px-4 py-5 md:hidden">
        <AccountMenu />
        <Link href="/vacancies" onClick={() => setOpen(false)}>Find Jobs</Link>
        <Link href="/safety" onClick={() => setOpen(false)}>Safety</Link>
        <Link href="/help" onClick={() => setOpen(false)}>Help</Link>
        <ThemeToggle />
      </nav>}
    </header>
  );
}

export function Footer() {
  return <footer className="border-t border-border bg-surface"><div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 text-sm text-secondary sm:px-6"><div className="flex flex-wrap gap-4"><Link href="/safety">Safety tips</Link><Link href="/help">Help</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/contact">Contact</Link></div><p>No upfront fees. No payments on this platform.</p></div></footer>;
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-screen flex-col"><Header /><main className="flex-1">{children}</main><Footer /></div>;
}
