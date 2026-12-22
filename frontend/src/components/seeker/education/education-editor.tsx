"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { Button, EmptyState } from "@/components/ui";
import { ApiError } from "@/lib/api";
import {
  addEducation,
  removeEducation,
  updateEducation,
  type EducationInput,
} from "@/services/seeker/education";
import type { EducationEntry } from "@/types";

import { EducationEntryCard } from "./education-entry-card";
import { EducationForm } from "./education-form";
import { errorsFromApi } from "./education-rules";

type EducationEditorProps = {
  entries: EducationEntry[];
  /** Receives the updated list after every change, so the page can refresh its score. */
  onChange: (entries: EducationEntry[]) => void;
};

/** Puts the most recent education first, as the API does. */
function newestFirst(list: EducationEntry[]): EducationEntry[] {
  return [...list].sort((a, b) => b.startMonth.localeCompare(a.startMonth));
}

/** Lets a seeker add, edit and remove schools and courses, each with its own documents. */
export function EducationEditor({ entries, onChange: reportChange }: EducationEditorProps) {
  const onChange = (next: EducationEntry[]) => reportChange(newestFirst(next));
  const [editingId, setEditingId] = useState<string | "new" | null>(entries.length ? null : "new");

  /** Saves the open form and returns API field errors, if any. */
  async function save(input: EducationInput) {
    try {
      if (editingId === "new") {
        onChange([await addEducation(input), ...entries]);
      } else if (editingId) {
        const saved = await updateEducation(editingId, input);
        onChange(entries.map((entry) => (entry.id === saved.id ? saved : entry)));
      }
      setEditingId(null);
    } catch (caught) {
      if (caught instanceof ApiError) {
        return errorsFromApi(caught.details as Record<string, string[]> | undefined);
      }
      throw caught;
    }
  }

  /** Deletes an entry and its documents after the seeker confirms. */
  async function remove(entry: EducationEntry) {
    if (!window.confirm(`Remove ${entry.qualification} and its documents?`)) {
      return;
    }
    await removeEducation(entry.id);
    onChange(entries.filter((item) => item.id !== entry.id));
  }

  return (
    <div className="grid gap-4">
      {editingId === "new" && <EducationForm onSave={save} onCancel={() => setEditingId(null)} />}
      {entries.length === 0 && editingId !== "new" && <EmptyState title="No education added yet" />}
      {entries.map((entry) =>
        editingId === entry.id ? (
          <EducationForm
            key={entry.id}
            initial={entry}
            onSave={save}
            onCancel={() => setEditingId(null)}
          />
        ) : (
          <EducationEntryCard
            key={entry.id}
            entry={entry}
            onEdit={() => setEditingId(entry.id)}
            onRemove={() => void remove(entry)}
            onDocumentsChange={(documents) =>
              onChange(
                entries.map((item) => (item.id === entry.id ? { ...item, documents } : item)),
              )
            }
          />
        ),
      )}
      {editingId === null && (
        <Button
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => setEditingId("new")}
        >
          <Plus className="size-4" aria-hidden="true" />
          {entries.length ? "Add another" : "Add education"}
        </Button>
      )}
    </div>
  );
}
