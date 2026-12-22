"use client";

import { EntryCard } from "@/components/seeker/history/entry-card";
import { HistoryEditor } from "@/components/seeker/history/history-editor";
import { formatPeriod } from "@/lib/history-period";
import { addExperience, removeExperience, updateExperience } from "@/services/seeker/experience";
import type { ExperienceEntry } from "@/types";

import { ExperienceForm } from "./experience-form";

type ExperienceEditorProps = {
  entries: ExperienceEntry[];
  /** Receives the updated list after every change, so the page can refresh its score. */
  onChange: (entries: ExperienceEntry[]) => void;
};

/** Lets a seeker add, edit and remove jobs, roles and skills, each with its own files. */
export function ExperienceEditor({ entries, onChange }: ExperienceEditorProps) {
  return (
    <HistoryEditor<ExperienceEntry>
      entries={entries}
      onChange={onChange}
      linkField="experienceEntryId"
      api={{ add: addExperience, update: updateExperience, remove: removeExperience }}
      labels={{
        empty: "No experience added yet",
        add: "Add experience",
        addAnother: "Add another job or skill",
        confirmRemove: (entry) => `Remove ${entry.title} and its files?`,
      }}
      renderForm={(props) => <ExperienceForm {...props} />}
      renderCard={({ entry, onEdit, onRemove }) => (
        <EntryCard
          title={entry.title}
          subtitle={entry.field ? `${entry.organisation} · ${entry.field}` : entry.organisation}
          period={formatPeriod(entry)}
          body={entry.description}
          documents={entry.documents}
          onEdit={onEdit}
          onRemove={onRemove}
        />
      )}
    />
  );
}
