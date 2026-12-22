"use client";

import { Pencil, Trash2 } from "lucide-react";

import { formatPeriod } from "@/services/seeker/education";
import type { Document, EducationEntry } from "@/types";

import { EducationDocuments } from "./education-documents";

type EducationEntryCardProps = {
  entry: EducationEntry;
  onEdit: () => void;
  onRemove: () => void;
  onDocumentsChange: (documents: Document[]) => void;
};

/** One education entry with its dates, details and supporting documents. */
export function EducationEntryCard({
  entry,
  onEdit,
  onRemove,
  onDocumentsChange,
}: EducationEntryCardProps) {
  return (
    <article className="grid gap-3 rounded-[20px] border border-border/70 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <h3 className="m-0 text-[16px] font-bold">{entry.qualification}</h3>
          <p className="m-0 text-sm text-ink">
            {entry.institution} · {entry.location}
          </p>
          <p className="m-0 text-sm text-secondary">{formatPeriod(entry)}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${entry.qualification}`}
            className="grid size-10 place-items-center rounded-full hover:bg-surface"
          >
            <Pencil className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${entry.qualification}`}
            className="grid size-10 place-items-center rounded-full text-danger hover:bg-surface"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      {entry.details && (
        <p className="m-0 whitespace-pre-line text-sm text-secondary">{entry.details}</p>
      )}
      <EducationDocuments
        entryId={entry.id}
        documents={entry.documents}
        onChange={onDocumentsChange}
      />
    </article>
  );
}
