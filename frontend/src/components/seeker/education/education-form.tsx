"use client";

import { useState, type FormEvent } from "react";

import { EntryFiles } from "@/components/seeker/history/entry-files";
import type { EntryFormProps, FieldErrors } from "@/components/seeker/history/history-editor";
import { Button, Checkbox, Field, Input, Textarea } from "@/components/ui";
import type { EducationInput } from "@/services/seeker/education";
import type { EducationEntry } from "@/types";

import { checkEducation } from "./education-rules";

const EMPTY: EducationInput = {
  institution: "",
  qualification: "",
  location: "",
  startMonth: "",
  endMonth: "",
  isCurrent: false,
  details: "",
};

/** Takes the editable fields out of a saved entry. */
function inputFrom(entry?: EducationEntry): EducationInput {
  if (!entry) {
    return EMPTY;
  }
  const input: Partial<typeof entry> = { ...entry };
  delete input.id;
  delete input.documents;
  return input as Omit<typeof entry, "id" | "documents">;
}

/** Form for one school, university or training centre, with its documents. */
export function EducationForm({
  initial,
  onSave,
  onRemoveExisting,
  onCancel,
}: EntryFormProps<EducationEntry>) {
  const [values, setValues] = useState<EducationInput>(inputFrom(initial));
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  /** Updates fields and clears their old error messages. */
  const set = (patch: Partial<EducationInput>) => {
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
    const found = checkEducation(values);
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
        <Field label="School or institution" error={errors.institution}>
          <Input
            value={values.institution}
            onChange={(e) => set({ institution: e.target.value })}
            placeholder="e.g. University of Lagos"
          />
        </Field>
        <Field label="Qualification or course" error={errors.qualification}>
          <Input
            value={values.qualification}
            onChange={(e) => set({ qualification: e.target.value })}
            placeholder="e.g. SSCE or B.Sc."
          />
        </Field>
        <Field label="Location" error={errors.location}>
          <Input
            value={values.location}
            onChange={(e) => set({ location: e.target.value })}
            placeholder="City and state"
          />
        </Field>
        <div className="grid items-start gap-3 min-[420px]:grid-cols-2 [&_input]:min-w-0">
          <Field label="Started" error={errors.startMonth}>
            <Input
              type="month"
              value={values.startMonth}
              onChange={(e) => set({ startMonth: e.target.value })}
            />
          </Field>
          <Field label="Finished" error={errors.endMonth}>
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
        label="I am still studying here"
        checked={values.isCurrent}
        onChange={(e) =>
          set({ isCurrent: e.target.checked, endMonth: e.target.checked ? "" : values.endMonth })
        }
      />
      <Field label="Details" optional error={errors.details}>
        <Textarea
          value={values.details}
          onChange={(e) => set({ details: e.target.value })}
          placeholder="Grade, subjects, awards or anything else worth knowing"
        />
      </Field>
      <EntryFiles
        existing={initial?.documents ?? []}
        onRemoveExisting={onRemoveExisting}
        pending={files}
        onPendingChange={setFiles}
        label="Certificates or transcripts"
        hint="Your certificate, result slip or transcript."
      />
      <div className="flex flex-wrap justify-end gap-3 max-[639px]:grid max-[639px]:grid-cols-[auto_1fr]">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" loading={isSaving} className="whitespace-nowrap max-[639px]:px-4">
          {files.length ? "Save education and files" : "Save education"}
        </Button>
      </div>
    </form>
  );
}
