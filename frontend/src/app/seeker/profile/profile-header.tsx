import type { SeekerProfile } from "@/types";
import { cn } from "@/components/ui/cn";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function ProfileHeader({
  profile,
  completeness,
}: {
  profile: SeekerProfile;
  completeness: number;
}) {
  return (
    <>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">My profile</p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={cn(
              "grid size-16 place-items-center rounded-full bg-accent-soft",
              "text-xl font-semibold text-accent-soft-text",
            )}
          >
            {initials(profile.fullName)}
          </div>
          <div>
            <h1 className="text-4xl">{profile.fullName}</h1>
            <p className="mt-2 text-secondary">
              {profile.location || "Add your location"} · {profile.email}
            </p>
            <p className="mt-1 text-sm text-secondary">{profile.phone}</p>
          </div>
        </div>
        <div className="rounded-full border-4 border-accent p-4 text-center">
          <strong>{completeness}%</strong>
          <span className="block text-xs text-muted">complete</span>
        </div>
      </div>
    </>
  );
}
