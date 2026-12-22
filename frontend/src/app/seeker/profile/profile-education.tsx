"use client";

import { EducationEditor } from "@/components/seeker/education";
import { Card } from "@/components/ui";
import type { EducationEntry } from "@/types";

/**
 * Profile section for schools, universities and training, each with its documents.
 * Entries save one at a time, so this section has no shared Save button.
 */
export function ProfileEducation({
  entries,
  onChange,
}: {
  entries: EducationEntry[];
  onChange: (entries: EducationEntry[]) => void;
}) {
  return (
    <Card className="scroll-mt-24">
      <h2 id="education" className="font-display text-[28px] leading-none">
        Education
      </h2>
      <p className="mt-2 text-sm text-secondary">
        Each school or course saves on its own. Attach certificates to the entry they belong to.
      </p>
      <div className="mt-5">
        <EducationEditor entries={entries} onChange={onChange} />
      </div>
    </Card>
  );
}
