"use client";

import { useState } from "react";

import { Checkbox, Chip, EmptyState, Field, Input, Textarea } from "@/components/ui";
import { JOB_CATEGORIES } from "@/lib/job-filters";
import { searchSkills } from "@/services/seeker";
import type { SeekerProfile } from "@/types";

import { ProfileSection } from "./profile-section";

export function ProfileSkills({
  profile,
  saveDraft,
}: {
  profile: SeekerProfile;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
}) {
  const [form, setForm] = useState({
    skills: profile.skills,
    preferredCategories: profile.preferredCategories,
    experience: profile.experience,
    education: profile.education,
  });
  const [skill, setSkill] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  function addSkill(value: string) {
    if (!value || form.skills.includes(value) || form.skills.length >= 8) {
      return;
    }
    setForm({ ...form, skills: [...form.skills, value] });
    setSkill("");
    setSuggestions([]);
  }

  function toggleCategory(category: string, checked: boolean) {
    setForm({
      ...form,
      preferredCategories: checked
        ? [...form.preferredCategories, category]
        : form.preferredCategories.filter((item) => item !== category),
    });
  }

  async function save() {
    setSaving(true);
    await saveDraft(form);
    setSaving(false);
  }

  return (
    <ProfileSection id="skills" title="Skills and work" saving={saving} onSave={() => void save()}>
      <Field label="Skills" hint="Search the shared DX Connect skills list and press Enter.">
        <Input
          value={skill}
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
      {form.skills.length ? (
        <div className="flex flex-wrap gap-2">
          {form.skills.map((item) => (
            <Chip
              key={item}
              onRemove={() =>
                setForm({ ...form, skills: form.skills.filter((current) => current !== item) })
              }
            >
              {item}
            </Chip>
          ))}
        </div>
      ) : (
        <EmptyState title="Add your first skill" />
      )}
      <Field label="Preferred job fields">
        <div className="grid gap-1 sm:grid-cols-2">
          {JOB_CATEGORIES.map((category) => (
            <Checkbox
              key={category}
              label={category}
              checked={form.preferredCategories.includes(category)}
              onChange={(event) => toggleCategory(category, event.target.checked)}
            />
          ))}
        </div>
      </Field>
      <Field label="Experience">
        <Textarea
          value={form.experience}
          onChange={(event) => setForm({ ...form, experience: event.target.value })}
        />
      </Field>
      <Field label="Education">
        <Textarea
          value={form.education}
          onChange={(event) => setForm({ ...form, education: event.target.value })}
        />
      </Field>
    </ProfileSection>
  );
}
