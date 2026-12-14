"use client";

import { useState } from "react";

import { X } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import { Button, Field, Input } from "@/components/ui";

import type { JobFormValues } from "./job-form-values";

const REQUIREMENT_ROW_CLASS_NAME =
  "flex items-center justify-between gap-3 border border-border " + "px-3 py-1 text-sm";

/** Collects at least one requirement and the salary terms wording. */
export function RequirementFields() {
  const {
    control,
    setValue,
    clearErrors,
    register,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const requirements = useWatch({ control, name: "requirements" }) ?? [];
  const [draftRequirement, setDraftRequirement] = useState("");

  /** Adds the typed requirement and clears the input for the next one. */
  function handleAddRequirement() {
    const requirement = draftRequirement.trim();
    if (!requirement) {
      return;
    }
    setValue("requirements", [...requirements, requirement], { shouldDirty: true });
    setDraftRequirement("");
    clearErrors("requirements");
  }

  /** Adds a requirement when Enter ends the typed line. */
  function handleRequirementKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();
    handleAddRequirement();
  }

  /** Removes one requirement by its position in the list. */
  function handleRemoveRequirement(requirementIndex: number) {
    setValue(
      "requirements",
      requirements.filter((requirement, index) => index !== requirementIndex),
      { shouldDirty: true },
    );
  }

  return (
    <div className="grid gap-7">
      <Field
        label="Requirements"
        hint="Add at least one requirement. Press Enter or choose ADD."
        error={errors.requirements?.message}
      >
        <Input
          value={draftRequirement}
          placeholder="Add a requirement"
          onChange={(event) => setDraftRequirement(event.target.value)}
          onKeyDown={handleRequirementKeyDown}
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={handleAddRequirement}>
            ADD
          </Button>
        </div>
        {requirements.length === 0 ? (
          <p className="text-sm text-muted">No requirements yet.</p>
        ) : (
          <ul className="grid gap-2">
            {requirements.map((requirement, index) => (
              <li key={`${index}-${requirement}`} className={REQUIREMENT_ROW_CLASS_NAME}>
                <span>{requirement}</span>
                <button
                  type="button"
                  aria-label={`Remove requirement ${requirement}`}
                  onClick={() => handleRemoveRequirement(index)}
                  className="grid size-11 shrink-0 place-items-center"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Field>
      <Field
        label="Salary terms"
        hint="For example: ₦150,000 monthly, paid at month end"
        error={errors.salaryTerms?.message}
      >
        <Input placeholder="State the salary offered" {...register("salaryTerms")} />
      </Field>
    </div>
  );
}
