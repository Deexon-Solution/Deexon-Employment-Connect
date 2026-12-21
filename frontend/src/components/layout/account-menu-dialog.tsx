import Link from "next/link";

import { Badge } from "@/components/ui";
import type { User } from "@/types";

function roleLabel(role: string) {
  const labels: Record<string, string> = {
    seeker: "Job seeker",
    employer: "Employer",
    admin: "Admin",
  };
  return labels[role] ?? role;
}

function accountGroups(user: User) {
  if (user.activeRole === "seeker") {
    return [
      [
        { label: "Saved jobs", href: "/seeker/saved" },
        { label: "Offers and placements", href: "/seeker/offers" },
        { label: "Reviews", href: "/seeker/reviews" },
        { label: "Notifications", href: "/seeker/notifications" },
        { label: "Notification settings", href: "/seeker/settings/notifications" },
        { label: "Settings", href: "/seeker/settings" },
      ],
      [
        { label: "Safety tips", href: "/safety" },
        { label: "Help", href: "/help" },
      ],
    ];
  }

  return [
    [
      {
        label: "Dashboard",
        href: user.activeRole === "employer" ? "/employer" : "/admin",
      },
    ],
    [
      { label: "Safety tips", href: "/safety" },
      { label: "Help", href: "/help" },
    ],
  ];
}

export function AccountMenuDialog({
  user,
  fullName,
  mode,
  onClose,
  onNavigate,
  onSwitchProfile,
  onSignOut,
}: {
  user: User;
  fullName: string;
  mode: "dropdown" | "mobile";
  onClose: () => void;
  onNavigate?: () => void;
  onSwitchProfile: () => void;
  onSignOut: () => void;
}) {
  const groups = accountGroups(user);
  const canSwitchProfile = user.roles.includes("seeker") && user.roles.includes("employer");
  const switchLabel = user.activeRole === "employer" ? "Switch to seeker" : "Switch to employer";

  function closeAfterNavigation() {
    onClose();
    onNavigate?.();
  }

  const accountDetails = (
    <div className={mode === "mobile" ? "px-4 pb-3 pt-1" : "border-b border-border p-4"}>
      <p className="text-[15px] font-semibold leading-5">{fullName}</p>
      <p className="mt-1 break-all text-[13px] leading-5 text-secondary">{user.email}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge>{roleLabel(user.activeRole)}</Badge>
        {!user.emailVerified && (
          <span className="bg-surface-sunken px-2 py-1 text-[11px] font-semibold text-muted">
            Email not verified
          </span>
        )}
      </div>
      {canSwitchProfile && (
        <button
          type="button"
          onClick={onSwitchProfile}
          className={
            mode === "mobile"
              ? "mt-3 text-[14px] font-semibold underline underline-offset-4"
              : "mt-3 text-[13px] font-semibold text-secondary underline underline-offset-4"
          }
        >
          {switchLabel}
        </button>
      )}
    </div>
  );

  return (
    <div
      role="dialog"
      aria-label="Account menu"
      className={
        mode === "mobile"
          ? "flex flex-col"
          : "menu-in absolute right-0 top-full z-50 mt-2 w-[260px] overflow-hidden rounded-[20px] border border-border/70 bg-white shadow-panel"
      }
    >
      {accountDetails}
      <div>
        {groups.map((group) => (
          <div key={group[0].href}>
            {group.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeAfterNavigation}
                className={
                  mode === "mobile"
                    ? "flex min-h-12 w-full items-center rounded-[16px] px-4 text-left text-[15px] font-semibold text-secondary transition-colors hover:bg-surface hover:text-ink"
                    : "flex h-12 items-center px-4 text-[14px] hover:bg-surface"
                }
              >
                {item.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onSignOut}
        className={
          mode === "mobile"
            ? "mt-2 flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#2a2826]"
            : "flex h-12 w-full items-center border-t border-border px-4 text-left text-[14px] text-danger hover:bg-surface"
        }
      >
        Sign out
      </button>
    </div>
  );
}
