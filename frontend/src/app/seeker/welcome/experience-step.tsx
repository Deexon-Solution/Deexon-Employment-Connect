"use client";

import { ExperienceEditor } from "@/components/seeker/experience";
import type { ExperienceEntry } from "@/types";

/** Welcome step for jobs, roles and skills the seeker has done, each with its own files. */
export function ExperienceStep({
  entries,
  onChange,
}: {
  entries: ExperienceEntry[];
  onChange: (entries: ExperienceEntry[]) => void;
}) {
  return (
    <div className="grid gap-4">
      <p className="m-0 text-sm text-secondary">
        Add each job, role or skill you have done, paid or not. Attach reference letters or samples
        of your work to the one they belong to. Employers see all of this when you apply.
      </p>
      <ExperienceEditor entries={entries} onChange={onChange} />
    </div>
  );
}
