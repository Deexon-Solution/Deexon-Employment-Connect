import Link from "next/link";
import { ChevronLeft, X } from "lucide-react";

import type { User } from "@/types";

const links = [
  ["/seeker/dashboard", "Dashboard"],
  ["/seeker/jobs", "Find Jobs"],
  ["/seeker/saved", "Saved"],
  ["/seeker/applications", "Applications"],
  ["/seeker/offers", "Offers and Placements"],
  ["/seeker/reviews", "Reviews"],
  ["/seeker/notifications", "Notifications"],
  ["/seeker/profile", "My Profile"],
];

export function SeekerNavigation({
  user,
  path,
  onClose,
  onSignOut,
}: {
  user?: User | null;
  path: string;
  onClose: () => void;
  onSignOut: () => void;
}) {
  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <Link href="/seeker/dashboard" className="font-display text-xl font-extrabold">
          Deexon
        </Link>
        <button
          type="button"
          className="rounded p-2 md:hidden"
          aria-label="Close menu"
          onClick={onClose}
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <nav className="grid gap-1">
        {links.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={`rounded-lg px-3 py-3 text-sm ${
              locationMatchesLink(path, href)
                ? "bg-accent-soft font-semibold text-accent-soft-text"
                : "text-secondary hover:bg-surface-sunken"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto border-t border-border pt-5">
        <Link href="/safety" className="block text-sm text-secondary">
          Safety tips
        </Link>
        <Link href="/help" className="mt-3 block text-sm text-secondary">
          Help
        </Link>
        <div className="mt-6 border-t border-border pt-4">
          <p className="font-semibold">{user?.seekerProfile?.fullName ?? user?.email}</p>
          {user?.roles.includes("employer") && (
            <Link
              href="/employer"
              className="mt-2 flex items-center gap-1 text-sm text-accent-text"
            >
              <ChevronLeft className="size-4 rotate-180" aria-hidden="true" />
              Switch profile
            </Link>
          )}
          <button
            type="button"
            className="mt-3 text-sm text-secondary underline"
            onClick={onSignOut}
          >
            Sign out
          </button>
        </div>
      </div>
    </>
  );
}

function locationMatchesLink(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
