"use client";

import { FileText, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";

import type { Document } from "@/types";

type EntryCardProps = {
  title: string;
  subtitle: string;
  period: string;
  body: string;
  documents: Document[];
  onEdit: () => void;
  onRemove: () => void;
  extra?: ReactNode;
};

/** A saved education or experience entry, with its files listed underneath. */
export function EntryCard({
  title,
  subtitle,
  period,
  body,
  documents,
  onEdit,
  onRemove,
  extra,
}: EntryCardProps) {
  return (
    <article className="grid gap-3 rounded-[20px] border border-border/70 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="grid gap-1">
          <h3 className="m-0 text-[16px] font-bold">{title}</h3>
          <p className="m-0 text-sm text-ink">{subtitle}</p>
          {period && <p className="m-0 text-sm text-secondary">{period}</p>}
          {extra}
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${title}`}
            className="grid size-10 place-items-center rounded-full hover:bg-surface"
          >
            <Pencil className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${title}`}
            className="grid size-10 place-items-center rounded-full text-danger hover:bg-surface"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      {body && <p className="m-0 whitespace-pre-line text-sm text-secondary">{body}</p>}
      {documents.length > 0 && (
        <ul className="m-0 grid list-none gap-1.5 p-0">
          {documents.map((document) => (
            <li key={document.id} className="flex items-center gap-2 text-[13px]">
              <FileText className="size-4 shrink-0 text-secondary" aria-hidden="true" />
              <span className="min-w-0 break-words">{document.name}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
