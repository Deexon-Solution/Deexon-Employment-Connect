"use client";

import type { RefObject } from "react";

import { Button } from "@/components/ui";
import { AccommodationFilters } from "@/components/job-filters/accommodation-filters";
import { CategoryFilter } from "@/components/job-filters/category-filter";
import { JobTypeFilter } from "@/components/job-filters/job-type-filter";
import { LocationFilter } from "@/components/job-filters/location-filter";
import { SkillsFilter } from "@/components/job-filters/skills-filter";
import type { JobFilterValues } from "@/lib/job-filters";

export type FilterGroup = "category" | "location" | "jobType" | "skills" | "accommodation";

const groupLabels: Record<FilterGroup, string> = {
  category: "Category",
  location: "Location",
  jobType: "Job type",
  skills: "Skills",
  accommodation: "Accommodation",
};

export function FilterPopover({
  group,
  values,
  onChange,
  onClear,
  onDone,
  popoverId,
  popoverRef,
}: {
  group: FilterGroup;
  values: JobFilterValues;
  onChange: (values: JobFilterValues) => void;
  onClear: () => void;
  onDone: () => void;
  popoverId: string;
  popoverRef: RefObject<HTMLDivElement | null>;
}) {
  function update(partial: Partial<JobFilterValues>) {
    onChange({ ...values, ...partial });
  }

  function toggleSkill(skill: string) {
    update({
      skills: values.skills.includes(skill)
        ? values.skills.filter((item) => item !== skill)
        : [...values.skills, skill],
    });
  }

  return (
    <div
      ref={popoverRef}
      id={popoverId}
      aria-label={`${groupLabels[group]} filters`}
      className="grid w-80 gap-4 rounded-[22px] border border-border/70 bg-white p-5 shadow-panel max-[639px]:w-full"
    >
      {group === "category" && (
        <CategoryFilter value={values.category} onChange={(category) => update({ category })} />
      )}
      {group === "location" && (
        <LocationFilter value={values.location} onChange={(location) => update({ location })} />
      )}
      {group === "jobType" && (
        <JobTypeFilter value={values.jobType} onChange={(jobType) => update({ jobType })} />
      )}
      {group === "skills" && <SkillsFilter selectedSkills={values.skills} onToggle={toggleSkill} />}
      {group === "accommodation" && <AccommodationFilters values={values} onChange={update} />}
      <div className="flex items-center justify-between border-t border-border pt-3">
        <Button type="button" variant="ghost" onClick={onClear}>
          Clear
        </Button>
        <Button type="button" onClick={onDone}>
          Done
        </Button>
      </div>
    </div>
  );
}
