"use client";

import { EducationEditor } from "@/components/seeker/education";
import type { EducationEntry } from "@/types";

/** Welcome step for schools, universities and training, each with its own documents. */
export function EducationStep({
  entries,
  onChange,
}: {
  entries: EducationEntry[];
  onChange: (entries: EducationEntry[]) => void;
}) {
  return (
    <div className="grid gap-4">
      <p className="m-0 text-sm text-secondary">
        Add each school, university or training centre. Attach certificates or transcripts to the
        one they belong to. Employers see all of this, with your CV, when you apply.
      </p>
      <EducationEditor entries={entries} onChange={onChange} />
    </div>
  );
}
