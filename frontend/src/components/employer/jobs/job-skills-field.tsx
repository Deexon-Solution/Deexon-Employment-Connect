"use client";

import { useState } from "react";

import { useFormContext, useWatch } from "react-hook-form";

import { Chip, Field, Input } from "@/components/ui";
import { searchSkills } from "@/services/seeker";

import { SKILLS_MAX_COUNT } from "./job-form-values";
import type { JobFormValues } from "./job-form-values";

/** Searches the shared skills list and collects up to eight job skills. */
export function JobSkillsField() {
  const {
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const skills = useWatch({ control, name: "skills" }) ?? [];
  const [skillQuery, setSkillQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  /** Adds one skill unless it is already selected or the limit is reached. */
  function addSkill(value: string) {
    const skill = value.trim();
    if (!skill || skills.includes(skill) || skills.length >= SKILLS_MAX_COUNT) {
      return;
    }
    setValue("skills", [...skills, skill], { shouldDirty: true });
    setSkillQuery("");
    setSuggestions([]);
    clearErrors("skills");
  }

  /** Searches the shared list as the typed query changes. */
  function handleSkillChange(event: React.ChangeEvent<HTMLInputElement>) {
    setSkillQuery(event.target.value);
    void searchSkills(event.target.value)
      .then(setSuggestions)
      .catch(() => setSuggestions([]));
  }

  /** Adds the typed skill when Enter ends the search line. */
  function handleSkillKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") {
      return;
    }
    event.preventDefault();
    addSkill(skillQuery);
  }

  /** Removes one selected skill from the job. */
  function handleRemoveSkill(skill: string) {
    setValue(
      "skills",
      skills.filter((selected) => selected !== skill),
      { shouldDirty: true },
    );
  }

  return (
    <Field
      label="Skills"
      hint="Search the shared DX Connect skills list and press Enter."
      error={errors.skills?.message}
    >
      <Input
        value={skillQuery}
        placeholder="Search skills"
        onChange={handleSkillChange}
        onKeyDown={handleSkillKeyDown}
      />
      {suggestions.length > 0 && (
        <div className="rounded-[14px] border border-border p-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="block min-h-11 w-full p-2 text-left text-sm hover:bg-surface-sunken"
              onClick={() => addSkill(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
      {skills.length === 0 ? (
        <p className="text-sm text-muted">No skills added yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <Chip key={skill} onRemove={() => handleRemoveSkill(skill)}>
              {skill}
            </Chip>
          ))}
        </div>
      )}
    </Field>
  );
}
