"use client";

import { UploadedFile } from "@/components/ui";
import type { Document } from "@/types";

import { PendingFiles } from "./pending-files";

type EntryFilesProps = {
  /** Files already saved with this entry (when editing). */
  existing: Document[];
  onRemoveExisting: (id: string) => void;
  /** Files chosen in this form; they upload when the entry is saved. */
  pending: File[];
  onPendingChange: (files: File[]) => void;
  label: string;
  hint: string;
};

/** The file part of an entry form: saved files plus newly chosen ones. */
export function EntryFiles({
  existing,
  onRemoveExisting,
  pending,
  onPendingChange,
  label,
  hint,
}: EntryFilesProps) {
  return (
    <div className="grid gap-2">
      {existing.map((document) => (
        <UploadedFile
          key={document.id}
          name={document.name}
          size={document.size}
          onRemove={() => onRemoveExisting(document.id)}
        />
      ))}
      <PendingFiles files={pending} onChange={onPendingChange} label={label} hint={hint} />
    </div>
  );
}
