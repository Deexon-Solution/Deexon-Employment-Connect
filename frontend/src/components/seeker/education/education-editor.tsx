"use client";

import { EntryCard } from "@/components/seeker/history/entry-card";
import { HistoryEditor } from "@/components/seeker/history/history-editor";
import { formatPeriod } from "@/lib/history-period";
import { addEducation, removeEducation, updateEducation } from "@/services/seeker/education";
import type { EducationEntry } from "@/types";

import { EducationForm } from "./education-form";

type EducationEditorProps = {
  entries: EducationEntry[];
  /** Receives the updated list after every change, so the page can refresh its score. */
  onChange: (entries: EducationEntry[]) => void;
};

/** Lets a seeker add, edit and remove schools and courses, each with its own documents. */
export function EducationEditor({ entries, onChange }: EducationEditorProps) {
  return (
    <HistoryEditor<EducationEntry>
      entries={entries}
      onChange={onChange}
      linkField="educationEntryId"
      api={{ add: addEducation, update: updateEducation, remove: removeEducation }}
      labels={{
        empty: "No education added yet",
        add: "Add education",
        addAnother: "Add another school or course",
        confirmRemove: (entry) => `Remove ${entry.qualification} and its documents?`,
      }}
      renderForm={(props) => <EducationForm {...props} />}
      renderCard={({ entry, onEdit, onRemove }) => (
        <EntryCard
          title={entry.qualification}
          subtitle={`${entry.institution} · ${entry.location}`}
          period={formatPeriod(entry)}
          body={entry.details}
          documents={entry.documents}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      )}
    />
  );
}
