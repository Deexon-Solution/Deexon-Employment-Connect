import { Bookmark } from "lucide-react";

import { Button, Chip } from "@/components/ui";
import type { Vacancy } from "@/types";

export function VacancyCardActions({
  vacancy,
  closed,
  isSaved,
  saveError,
  reasons,
  onApply,
  onSave,
}: {
  vacancy: Vacancy;
  closed: boolean;
  isSaved: boolean;
  saveError: string;
  reasons: string[];
  onApply: () => void;
  onSave: () => void;
}) {
  return (
    <>
      <div className="mt-auto flex gap-2 pt-5">
        <Button className="flex-1" disabled={closed || vacancy.ownVacancy} onClick={onApply}>
          Apply
        </Button>
        <button
          className="rounded-lg border border-border p-3"
          aria-label="Save vacancy"
          onClick={onSave}
        >
          <Bookmark
            aria-hidden="true"
            className={`size-5 ${isSaved ? "fill-accent text-accent" : ""}`}
          />
        </button>
      </div>
      {saveError && (
        <p className="mt-3 text-sm text-danger" role="alert">
          {saveError}
        </p>
      )}
      {vacancy.ownVacancy && (
        <p className="mt-3 text-sm text-muted">
          You cannot apply to your own employer&apos;s vacancy.
        </p>
      )}
      {reasons.length > 0 && (
        <div className="mt-3">
          <p className="font-mono text-[11px] uppercase tracking-[.15em] text-muted">
            Why this matches
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {reasons.map((reason) => (
              <Chip key={reason}>{reason}</Chip>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
