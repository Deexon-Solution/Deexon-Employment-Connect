"use client";

import { useState } from "react";

import { Checkbox, Chip, EmptyState, Field, Input, Textarea } from "@/components/ui";
import { JOB_CATEGORIES } from "@/lib/job-filters";
import { searchSkills } from "@/services/seeker";
import type { SeekerProfile } from "@/types";

import type { StepErrors } from "./types";

export function SkillsStep({
  draft,
  onChange,
  errors,
}: {
  draft: SeekerProfile;
  onChange: (patch: Partial<SeekerProfile>) => void;
  errors: StepErrors;
}) {
  const [skill, setSkill] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  function addSkill(value: string) {
    if (!value || draft.skills.includes(value) || draft.skills.length >= 8) {
      return;
    }
    onChange({ skills: [...draft.skills, value] });
    setSkill("");
    setSuggestions([]);
  }

  function toggleCategory(category: string, checked: boolean) {
    onChange({
      preferredCategories: checked
        ? [...draft.preferredCategories, category]
        : draft.preferredCategories.filter((item) => item !== category),
    });
  }

  return (
    <div className="grid gap-5">
      <Field
        label="Skills"
        hint="Search the shared DX Connect skills list and press Enter."
        error={errors.skills}
      >
        <Input
          value={skill}
          aria-invalid={Boolean(errors.skills)}
          onChange={(event) => {
            setSkill(event.target.value);
            void searchSkills(event.target.value)
              .then(setSuggestions)
              .catch(() => setSuggestions([]));
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addSkill(skill);
            }
          }}
        />
        {suggestions.length > 0 && (
          <div className="rounded-[14px] border border-border p-2">
            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                className="block w-full p-2 text-left text-sm hover:bg-surface-sunken"
                onClick={() => addSkill(item)}
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </Field>
      {draft.skills.length ? (
        <div className="flex flex-wrap gap-2">
          {draft.skills.map((item) => (
            <Chip
              key={item}
              onRemove={() =>
                onChange({ skills: draft.skills.filter((current) => current !== item) })
              }
            >
              {item}
            </Chip>
          ))}
        </div>
      ) : (
        <EmptyState title="Add your first skill" />
      )}
      <Field label="Preferred job fields" error={errors.preferredCategories}>
        <div className="grid gap-1 sm:grid-cols-2">
          {JOB_CATEGORIES.map((category) => (
            <Checkbox
              key={category}
              label={category}
              checked={draft.preferredCategories.includes(category)}
              onChange={(event) => toggleCategory(category, event.target.checked)}
            />
          ))}
        </div>
      </Field>
      <Field label="Experience" error={errors.experience}>
        <Textarea
          value={draft.experience}
          placeholder="What have you done before?"
          onChange={(event) => onChange({ experience: event.target.value })}
        />
      </Field>
      <Field label="Education" error={errors.education}>
        <Textarea
          value={draft.education}
          placeholder="School, training or certificates"
          onChange={(event) => onChange({ education: event.target.value })}
        />
      </Field>
    </div>
  );
}
