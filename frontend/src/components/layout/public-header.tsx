"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { AccountMenu } from "./account-menu";

// The saved preference is only available in the browser. Mount the select
// there so its displayed option agrees with the theme on the first visit.
const ThemeToggle = dynamic(
  () => import("@/components/ui/theme-toggle").then((module) => module.ThemeToggle),
  {
    ssr: false,
    loading: () => <span aria-hidden="true" className="inline-block h-11 w-36" />,
  },
);

const links = [
  { href: "/vacancies", label: "Find Jobs" },
  { href: "/safety", label: "Safety" },
  { href: "/help", label: "Help" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const navigationId = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <header
      className="border-b border-border bg-surface"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open && trigger.current?.getClientRects().length) {
          setOpen(false);
          trigger.current.focus();
        }
      }}
    >
      <div
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6
        px-4 sm:px-6 lg:flex-nowrap"
      >
        <Link
          href="/"
          onNavigate={() => setOpen(false)}
          className="my-3 flex min-h-11 flex-col justify-center gap-1 rounded-sm"
        >
          <span className="font-display text-xl leading-none font-extrabold">Deexon</span>
          <span className="text-[13px] leading-tight font-medium text-secondary">
            Employment Connects
          </span>
        </Link>
        <button
          type="button"
          ref={trigger}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-controls={navigationId}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="grid size-11 place-items-center rounded-lg border border-border
            hover:bg-surface-sunken lg:hidden"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav
          id={navigationId}
          aria-label="Primary"
          className={`${open ? "flex" : "hidden"}
          w-full flex-col gap-3 border-t border-border py-4 lg:flex lg:w-auto lg:flex-row
          lg:items-center lg:gap-6 lg:border-0 lg:py-0`}
        >
          <div className="flex flex-col lg:flex-row lg:gap-5">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onNavigate={() => setOpen(false)}
                className="inline-flex min-h-11 items-center rounded-sm text-[13px] font-semibold
                  tracking-[.08em] text-secondary uppercase hover:text-accent-text hover:underline"
              >
                {label}
              </Link>
            ))}
          </div>
          <div
            className="flex flex-wrap items-center justify-between gap-4 border-t border-border
            pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6 [&_select]:min-h-11 [&_select]:text-base"
          >
            <ThemeToggle />
            <AccountMenu />
          </div>
        </nav>
      </div>
    </header>
  );
}
