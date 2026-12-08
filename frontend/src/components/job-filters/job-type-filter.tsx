"use client";

import { Field, Select } from "@/components/ui";
import { JOB_TYPES } from "@/lib/job-filters";

export function JobTypeFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label="Job type">
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All job types</option>
        {JOB_TYPES.map((jobType) => (
          <option key={jobType}>{jobType}</option>
        ))}
      </Select>
    </Field>
  );
}
