"use client";

import { useState, type FormEvent } from "react";

import { EntryFiles } from "@/components/seeker/history/entry-files";
import type { EntryFormProps, FieldErrors } from "@/components/seeker/history/history-editor";
import { Button, Checkbox, Field, Input, Select, Textarea } from "@/components/ui";
import { JOB_CATEGORIES } from "@/lib/job-filters";
import type { ExperienceInput } from "@/services/seeker/experience";
import type { ExperienceEntry } from "@/types";

const EMPTY: ExperienceInput = {
  title: "",
  organisation: "",
  field: "",
  startMonth: "",
  endMonth: "",
  isCurrent: false,
  description: "",
};

/** Takes the editable fields out of a saved entry. */
function inputFrom(entry?: ExperienceEntry): ExperienceInput {
  if (!entry) {
    return EMPTY;
  }
  const input: Partial<typeof entry> = { ...entry };
  delete input.id;
  delete input.documents;
  return input as Omit<typeof entry, "id" | "documents">;
}

/** Checks an entry the same way the API does, so mistakes show before saving. */
function checkExperience(values: ExperienceInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.title.trim()) {
    errors.title = "Enter the role or skill.";
  }
  if (!values.organisation.trim()) {
    errors.organisation = "Enter where you did it.";
  }
  if (!values.description.trim()) {
    errors.description = "Describe what you did.";
  }
  if (
    !values.isCurrent &&
    values.startMonth &&
    values.endMonth &&
    values.endMonth < values.startMonth
  ) {
    errors.endMonth = "The finish month cannot be before the start month.";
  }
  return errors;
}

/** Form for one job, role or skill, with files that back it up. */
export function ExperienceForm({
  initial,
  onSave,
  onRemoveExisting,
  onCancel,
}: EntryFormProps<ExperienceEntry>) {
  const [values, setValues] = useState<ExperienceInput>(inputFrom(initial));
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  /** Updates fields and clears their old error messages. */
  const set = (patch: Partial<ExperienceInput>) => {
    setValues((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      const next = { ...current };
      Object.keys(patch).forEach((key) => delete next[key]);
      return next;
    });
  };

  /** Checks the entry here first, then saves it with its files. */
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = checkExperience(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    setIsSaving(true);
    const apiErrors = await onSave(values, files);
    setIsSaving(false);
    if (apiErrors) {
      setErrors(apiErrors);
    }
  }

  return (
    <form
      className="grid gap-4 rounded-[20px] border border-border/70 bg-surface p-4 max-[639px]:p-3"
      onSubmit={handleSubmit}
    >
      <div className="grid items-start gap-4 min-[720px]:grid-cols-2">
        <Field label="Role or skill" error={errors.title}>
          <Input
            value={values.title}
            onChange={(e) => set({ title: e.target.value })}
            placeholder="e.g. Cashier or Tailoring"
          />
        </Field>
        <Field label="Where" error={errors.organisation}>
          <Input
            value={values.organisation}
            onChange={(e) => set({ organisation: e.target.value })}
            placeholder="e.g. Mama Ngozi Stores"
          />
        </Field>
        <Field label="Related job field" optional error={errors.field}>
          <Select value={values.field} onChange={(e) => set({ field: e.target.value })}>
            <option value="">Choose a field</option>
            {JOB_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid items-start gap-3 min-[420px]:grid-cols-2 [&_input]:min-w-0">
          <Field label="Started" optional error={errors.startMonth}>
            <Input
              type="month"
              value={values.startMonth}
              onChange={(e) => set({ startMonth: e.target.value })}
            />
          </Field>
          <Field label="Finished" optional error={errors.endMonth}>
            <Input
              type="month"
              value={values.isCurrent ? "" : values.endMonth}
              disabled={values.isCurrent}
              onChange={(e) => set({ endMonth: e.target.value })}
            />
          </Field>
        </div>
      </div>
      <Checkbox
        label="I am still doing this"
        checked={values.isCurrent}
        onChange={(e) =>
          set({ isCurrent: e.target.checked, endMonth: e.target.checked ? "" : values.endMonth })
        }
      />
      <Field label="Description" error={errors.description}>
        <Textarea
          value={values.description}
          onChange={(e) => set({ description: e.target.value })}
          placeholder="What you did, what you were responsible for, and anything you achieved"
        />
      </Field>
      <EntryFiles
        existing={initial?.documents ?? []}
        onRemoveExisting={onRemoveExisting}
        pending={files}
        onPendingChange={setFiles}
        label="Supporting files"
        hint="A reference letter, work samples or photos of your work."
      />
      <div className="flex flex-wrap justify-end gap-3 max-[639px]:grid max-[639px]:grid-cols-[auto_1fr]">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" loading={isSaving} className="whitespace-nowrap max-[639px]:px-4">
          {files.length ? "Save experience and files" : "Save experience"}
        </Button>
      </div>
    </form>
  );
}
