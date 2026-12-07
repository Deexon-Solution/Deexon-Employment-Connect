"use client";

import { Field, Select } from "@/components/ui";
import { JOB_CATEGORIES, JOB_LOCATIONS, JOB_TYPES, type JobFilterValues } from "@/lib/job-filters";
import { AccommodationFilters } from "@/components/job-filters/accommodation-filters";
import { SkillsFilter } from "@/components/job-filters/skills-filter";

export function JobFiltersForm({
  values,
  onChange,
}: {
  values: JobFilterValues;
  onChange: (values: JobFilterValues) => void;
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
    <div className="grid gap-4">
      <Field label="Category">
        <Select
          value={values.category}
          onChange={(event) => update({ category: event.target.value })}
        >
          <option value="">All categories</option>
          {JOB_CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </Select>
      </Field>
      <Field label="Location">
        <Select
          value={values.location}
          onChange={(event) => update({ location: event.target.value })}
        >
          <option value="">All locations</option>
          {JOB_LOCATIONS.map((location) => (
            <option key={location}>{location}</option>
          ))}
        </Select>
      </Field>
      <Field label="Job type">
        <Select
          value={values.jobType}
          onChange={(event) => update({ jobType: event.target.value })}
        >
          <option value="">All job types</option>
          {JOB_TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </Select>
      </Field>
      <Field label="Skills">
        <SkillsFilter selectedSkills={values.skills} onToggle={toggleSkill} />
      </Field>
      <AccommodationFilters values={values} onChange={update} />
    </div>
  );
}
