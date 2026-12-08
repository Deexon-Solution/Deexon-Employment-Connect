"use client";

import { useState } from "react";

import { Card, Chip, EmptyState, Field, Input } from "@/components/ui";
import type { SeekerProfile } from "@/types";
import { searchSkills } from "@/services/seeker";

export function ProfileSkills({
  profile,
  saveDraft,
}: {
  profile: SeekerProfile;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
}) {
  const [skill, setSkill] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  function addSkill(value: string) {
    if (!value || profile.skills.includes(value) || profile.skills.length >= 8) {
      return;
    }
    void saveDraft({ skills: [...profile.skills, value] });
    setSkill("");
    setSuggestions([]);
  }

  return (
    <Card>
      <details open>
        <summary className="cursor-pointer text-lg font-semibold">Skills</summary>
        <div className="mt-4 grid gap-4">
          <Field
            label="Add up to 8 skills"
            hint="Search the shared DX Connect skills list and press Enter."
          >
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
              <div className="rounded-lg border border-border p-2">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="block w-full rounded p-2 text-left text-sm hover:bg-surface-sunken"
                    onClick={() => addSkill(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </Field>
          {profile.skills.length ? (
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((item) => (
                <Chip key={item}>{item}</Chip>
              ))}
            </div>
          ) : (
            <EmptyState title="Add your first skill" />
          )}
        </div>
      </details>
    </Card>
  );
}
