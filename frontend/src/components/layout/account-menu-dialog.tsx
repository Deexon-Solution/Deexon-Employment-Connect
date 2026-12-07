import Link from "next/link";

import { LogOut, UserRound } from "lucide-react";

import { Badge, ThemeToggle } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import type { User } from "@/types";

function roleLabel(role: string) {
  const labels: Record<string, string> = {
    seeker: "Job seeker",
    employer: "Employer",
    admin: "Admin",
  };
  return labels[role] ?? role;
}

export function AccountMenuDialog({
  user,
  fullName,
  menuLinks,
  onClose,
  onSwitchProfile,
  onSignOut,
}: {
  user: User;
  fullName: string;
  menuLinks: Array<{ label: string; href: string }>;
  onClose: () => void;
  onSwitchProfile: () => void;
  onSignOut: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-label="Account menu"
      className={cn(
        "absolute right-0 top-12 z-50 w-72 rounded-xl border border-border",
        "bg-surface p-3 shadow-xl",
      )}
    >
      <div className="border-b border-border px-3 pb-3">
        <p className="font-semibold">{fullName}</p>
        <p className="mt-1 text-sm text-secondary">{user.email}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge>{roleLabel(user.activeRole)}</Badge>
          {!user.emailVerified && (
            <span
              className={cn(
                "rounded-full bg-surface-sunken px-2.5 py-1 font-mono text-[11px]",
                "uppercase tracking-[.18em] text-muted",
              )}
            >
              Email not verified
            </span>
          )}
        </div>
        <div className="grid gap-1 py-2">
          {menuLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-sm hover:bg-surface-sunken"
            >
              {item.label}
            </Link>
          ))}
          {user.roles.includes("seeker") && user.roles.includes("employer") && (
            <button
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm",
                "hover:bg-surface-sunken",
              )}
              onClick={onSwitchProfile}
            >
              <UserRound className="size-4" aria-hidden="true" />
              Switch profile
            </button>
          )}
          <div className="rounded-lg px-3 py-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[.08em] text-muted">
              Theme
            </p>
            <ThemeToggle />
          </div>
          <button
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm",
              "text-danger hover:bg-surface-sunken",
            )}
            onClick={onSignOut}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
