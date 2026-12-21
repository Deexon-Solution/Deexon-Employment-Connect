"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { cn } from "@/components/ui/cn";
import { useAuth } from "@/services/auth";

import { EMPLOYER_ROUTES } from "./employer-routes";

const ACCOUNT_LINKS = [
  { label: "Interviews", href: EMPLOYER_ROUTES.interviews },
  { label: "Offers", href: EMPLOYER_ROUTES.offers },
  { label: "Placements", href: EMPLOYER_ROUTES.placements },
  { label: "Reviews of workers", href: EMPLOYER_ROUTES.reviews },
  { label: "Settings", href: EMPLOYER_ROUTES.settings },
];

type EmployerAccountLinksProps = {
  /** Renders the full-width phone-style action rows. */
  isMobile?: boolean;
  /** Closes the containing menu before following a link or action. */
  onNavigate: () => void;
  /** Marks an intentional departure before updating shared auth state. */
  onLeave: () => void;
};

/** Shares the employer account destinations and role actions between both menus. */
export function EmployerAccountLinks({
  isMobile = false,
  onNavigate,
  onLeave,
}: EmployerAccountLinksProps) {
  const router = useRouter();
  const { user, setActiveRole, signOut } = useAuth();
  const canSwitch = user?.roles.includes("seeker");
  const rowClass = isMobile
    ? "flex min-h-12 w-full items-center rounded-[16px] px-4 text-left text-[15px] font-semibold text-secondary transition-colors hover:bg-surface hover:text-ink"
    : "flex min-h-11 w-full items-center px-4 py-2 text-left text-sm hover:bg-surface";

  /** Keeps the browser session and shared demo data when changing profiles. */
  function handleSwitchProfile() {
    onLeave();
    onNavigate();
    setActiveRole("seeker");
    router.push("/seeker/dashboard");
  }

  /** Returns to the landing page after explicitly ending the session. */
  function handleSignOut() {
    onLeave();
    onNavigate();
    signOut();
    router.push("/");
  }

  return (
    <div>
      {ACCOUNT_LINKS.map(({ label, href }) => (
        <Link key={href} className={rowClass} href={href} prefetch={false} onClick={onNavigate}>
          {label}
        </Link>
      ))}
      <div className={isMobile ? undefined : "border-y border-border"}>
        <Link className={rowClass} href="/help" onClick={onNavigate}>
          Help
        </Link>
      </div>
      {canSwitch ? (
        <button type="button" className={rowClass} onClick={handleSwitchProfile}>
          Switch to job seeker
        </button>
      ) : (
        <Link className={rowClass} href="/seeker/profile" onClick={onNavigate}>
          Add a job seeker profile <span className="ml-1 text-xs text-muted">(coming later)</span>
        </Link>
      )}
      <button
        type="button"
        onClick={handleSignOut}
        className={
          isMobile
            ? "mt-2 flex min-h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white"
            : cn(rowClass, "border-t border-border")
        }
      >
        Sign out
      </button>
    </div>
  );
}
