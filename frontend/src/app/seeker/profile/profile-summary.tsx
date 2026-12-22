"use client";

import { Avatar } from "@/components/ui";
import type { SeekerProfile } from "@/types";
import type { ProfileCompleteness } from "@/services/seeker";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const links = [
  { href: "#about", label: "About you" },
  { href: "#skills", label: "Skills and work" },
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#documents", label: "Documents" },
  { href: "#stay", label: "A place to stay" },
  { href: "#availability", label: "Availability" },
];

export function ProfileSummary({
  profile,
  completeness,
}: {
  profile: SeekerProfile;
  completeness: ProfileCompleteness;
}) {
  const next = completeness.missing[0];

  return (
    <aside className="min-[960px]:sticky min-[960px]:top-28 min-[960px]:self-start">
      <Avatar initials={initials(profile.fullName)} size={72} alt={profile.fullName} />
      <h2 className="mt-4 font-display text-[28px] leading-none">{profile.fullName}</h2>
      <p className="mt-1 text-sm text-secondary">{profile.location || "Add your city"}</p>
      <div className="mt-5">
        <div className="h-[6px] w-full bg-[#E2DED2]">
          <div className="h-full bg-ink" style={{ width: `${completeness.percent}%` }} />
        </div>
        <p className="mt-2 text-sm font-semibold">{completeness.percent}% complete</p>
        {next && <p className="mt-1 text-xs text-muted">Next: {next.label}</p>}
      </div>
      <nav aria-label="Profile sections" className="mt-5 grid gap-2 text-sm">
        {links.map((link) => (
          <a key={link.href} href={link.href} className="hover:underline">
            {link.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
