"use client";

import { Plus } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button, EmptyState } from "@/components/ui";
import { ApiError } from "@/lib/api";
import {
  deleteSeekerDocument,
  uploadSeekerDocument,
  type EntryLink,
} from "@/services/seeker/documents";
import type { Document } from "@/types";

import { newestFirst } from "@/lib/history-period";

/** Field-keyed messages shown under form fields. */
export type FieldErrors = Record<string, string>;

/** What every history entry (education or experience) has in common. */
type Entry = { id: string; startMonth: string; documents: Document[] };

/** Everything a form needs; the editor supplies the saving and file handling. */
export type EntryFormProps<E extends Entry> = {
  initial?: E;
  onSave: (input: Omit<E, "id" | "documents">, files: File[]) => Promise<FieldErrors | void>;
  onRemoveExisting: (id: string) => void;
  onCancel: () => void;
};

type HistoryEditorProps<E extends Entry> = {
  entries: E[];
  onChange: (entries: E[]) => void;
  linkField: EntryLink["field"];
  api: {
    add: (input: Omit<E, "id" | "documents">) => Promise<E>;
    update: (id: string, input: Omit<E, "id" | "documents">) => Promise<E>;
    remove: (id: string) => Promise<void>;
  };
  labels: { empty: string; add: string; addAnother: string; confirmRemove: (entry: E) => string };
  renderForm: (props: EntryFormProps<E>) => ReactNode;
  renderCard: (props: { entry: E; onEdit: () => void; onRemove: () => void }) => ReactNode;
};

/** Turns API field details into form messages. */
function errorsFromApi(caught: unknown): FieldErrors | undefined {
  if (!(caught instanceof ApiError)) {
    return undefined;
  }
  const details = (caught.details ?? {}) as Record<string, string[]>;
  return Object.fromEntries(Object.entries(details).map(([key, list]) => [key, list[0]]));
}

/**
 * Shared list editor for education and experience: add, edit and remove entries, with files
 * chosen in the form uploaded to the entry as soon as it is saved.
 */
export function HistoryEditor<E extends Entry>(props: HistoryEditorProps<E>) {
  const { entries, linkField, api, labels, renderForm, renderCard } = props;
  const [editingId, setEditingId] = useState<string | null>(entries.length ? null : "new");
  const [notice, setNotice] = useState("");
  const onChange = (next: E[]) => props.onChange(newestFirst(next));

  /** Saves the entry, then uploads each chosen file to it. */
  async function save(input: Omit<E, "id" | "documents">, files: File[]) {
    setNotice("");
    let saved: E;
    try {
      saved =
        editingId === "new" ? await api.add(input) : await api.update(editingId as string, input);
    } catch (caught) {
      const errors = errorsFromApi(caught);
      if (errors) {
        return errors;
      }
      throw caught;
    }
    const uploaded: Document[] = [];
    const failed: string[] = [];
    for (const file of files) {
      try {
        uploaded.push(
          await uploadSeekerDocument(file, "CERTIFICATE", { field: linkField, id: saved.id }),
        );
      } catch {
        failed.push(file.name);
      }
    }
    const withFiles = { ...saved, documents: [...saved.documents, ...uploaded] };
    const others = entries.filter((entry) => entry.id !== saved.id);
    onChange([withFiles, ...others]);
    setEditingId(null);
    if (failed.length) {
      setNotice(
        `Saved, but these files did not upload: ${failed.join(", ")}. Edit the entry to try again.`,
      );
    }
  }

  /** Deletes one saved file from the entry being edited. */
  async function removeExisting(entryId: string, documentId: string) {
    await deleteSeekerDocument(documentId);
    onChange(
      entries.map((entry) =>
        entry.id === entryId
          ? {
              ...entry,
              documents: entry.documents.filter((document) => document.id !== documentId),
            }
          : entry,
      ),
    );
  }

  /** Deletes an entry and its files after the seeker confirms. */
  async function remove(entry: E) {
    if (!window.confirm(labels.confirmRemove(entry))) {
      return;
    }
    await api.remove(entry.id);
    onChange(entries.filter((item) => item.id !== entry.id));
  }

  const formFor = (initial?: E) =>
    renderForm({
      initial,
      onSave: save,
      onRemoveExisting: (documentId) => initial && void removeExisting(initial.id, documentId),
      onCancel: () => setEditingId(null),
    });

  return (
    <div className="grid gap-4">
      {notice && (
        <p className="m-0 text-sm text-danger" role="alert">
          {notice}
        </p>
      )}
      {editingId === "new" && formFor()}
      {entries.length === 0 && editingId !== "new" && <EmptyState title={labels.empty} />}
      {entries.map((entry) => (
        <div key={entry.id}>
          {editingId === entry.id
            ? formFor(entry)
            : renderCard({
                entry,
                onEdit: () => setEditingId(entry.id),
                onRemove: () => void remove(entry),
              })}
        </div>
      ))}
      {editingId === null && (
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => setEditingId("new")}
        >
          <Plus className="size-4" aria-hidden="true" />
          {entries.length ? labels.addAnother : labels.add}
        </Button>
      )}
    </div>
  );
}
