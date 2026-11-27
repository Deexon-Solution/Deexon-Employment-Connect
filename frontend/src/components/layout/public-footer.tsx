import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const links = [
  { href: "/safety", label: "Safety tips" },
  { href: "/help", label: "Help" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-6">
        <nav aria-label="Footer" className="grid grid-cols-[repeat(3,max-content)] gap-x-6 sm:flex sm:flex-wrap">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center rounded-sm text-[13px] font-semibold tracking-[.08em] text-secondary uppercase hover:text-accent-text hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <p className="flex items-start gap-2 border-t border-border pt-4 text-base leading-6 text-secondary lg:border-0 lg:pt-0">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-text" />
          No upfront fees. No payments on this platform.
        </p>
      </div>
    </footer>
  );
}
