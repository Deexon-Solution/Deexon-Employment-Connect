"use client";

import { useState, type FormEvent } from "react";

import { Button, Checkbox, Field, Input, Textarea } from "@/components/ui";
import type { EducationInput } from "@/services/seeker/education";

import { checkEducation, type EducationErrors } from "./education-rules";

const EMPTY: EducationInput = {
  institution: "",
  qualification: "",
  location: "",
  startMonth: "",
  endMonth: "",
  isCurrent: false,
  details: "",
};

type EducationFormProps = {
  /** Values to edit; leave out to add a new entry. */
  initial?: EducationInput;
  /** Saves the entry; return field errors from the API to show them. */
  onSave: (input: EducationInput) => Promise<EducationErrors | void>;
  onCancel: () => void;
};

/** Form for one school, university or training centre. */
export function EducationForm({ initial, onSave, onCancel }: EducationFormProps) {
  const [values, setValues] = useState<EducationInput>(initial ?? EMPTY);
  const [errors, setErrors] = useState<EducationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const set = (patch: Partial<EducationInput>) =>
    setValues((current) => ({ ...current, ...patch }));

  /** Checks the entry here first, then saves it and shows any problems the API finds. */
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = checkEducation(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      return;
    }
    setIsSaving(true);
    const apiErrors = await onSave(values);
    setIsSaving(false);
    if (apiErrors) {
      setErrors(apiErrors);
    }
  }

  return (
    <form
      className="grid gap-4 rounded-[20px] border border-border/70 bg-surface p-4"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-4 min-[720px]:grid-cols-2">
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
            placeholder="e.g. SSCE, B.Sc. Accounting"
          />
        </Field>
        <Field label="Location" error={errors.location}>
          <Input
            value={values.location}
            onChange={(e) => set({ location: e.target.value })}
            placeholder="City and state"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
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
      <div className="flex flex-wrap justify-end gap-3">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" loading={isSaving}>
          Save education
        </Button>
      </div>
    </form>
  );
}
