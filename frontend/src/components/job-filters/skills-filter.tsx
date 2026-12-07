"use client";

import { useState } from "react";

import { useQuery } from "@tanstack/react-query";

import { Checkbox, ErrorState, Input, Skeleton } from "@/components/ui";
import { listSkills } from "@/services/seeker";

export function SkillsFilter({
  selectedSkills,
  onToggle,
}: {
  selectedSkills: string[];
  onToggle: (skill: string) => void;
}) {
  const [skillQuery, setSkillQuery] = useState("");
  const skillsQuery = useQuery({ queryKey: ["skills"], queryFn: listSkills, staleTime: Infinity });
  const skills = (skillsQuery.data ?? []).filter((skill) =>
    skill.toLowerCase().includes(skillQuery.toLowerCase()),
  );

  return (
    <>
      <Input
        aria-label="Filter skills"
        placeholder="Find a skill"
        value={skillQuery}
        onChange={(event) => setSkillQuery(event.target.value)}
      />
      {skillsQuery.isLoading ? (
        <Skeleton className="h-24" />
      ) : skillsQuery.isError ? (
        <ErrorState onRetry={() => skillsQuery.refetch()} />
      ) : skills.length ? (
        <div className="grid max-h-48 gap-2 overflow-y-auto rounded-lg border border-border p-3">
          {skills.map((skill) => (
            <Checkbox
              key={skill}
              label={skill}
              checked={selectedSkills.includes(skill)}
              onChange={() => onToggle(skill)}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted">No skills found.</p>
      )}
    </>
  );
}
