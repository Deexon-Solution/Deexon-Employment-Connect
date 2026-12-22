"use client";

import { ExperienceEditor } from "@/components/seeker/experience";
import { Card } from "@/components/ui";
import type { ExperienceEntry } from "@/types";

/**
 * Profile section for jobs, roles and skills, each with its files.
 * Entries save one at a time, so this section has no shared Save button.
 */
export function ProfileExperience({
  entries,
  onChange,
}: {
  entries: ExperienceEntry[];
  onChange: (entries: ExperienceEntry[]) => void;
}) {
  return (
    <Card className="scroll-mt-24">
      <h2 id="experience" className="font-display text-[28px] leading-none">
        Experience
      </h2>
      <p className="mt-2 text-sm text-secondary">
        Each job or skill saves on its own. Attach reference letters or work samples to the entry
        they belong to.
      </p>
      <div className="mt-5">
        <ExperienceEditor entries={entries} onChange={onChange} />
      </div>
    </Card>
  );
}
