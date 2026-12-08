"use client";

import { Field, Select } from "@/components/ui";
import { JOB_LOCATIONS } from "@/lib/job-filters";

export function LocationFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label="Location">
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All locations</option>
        {JOB_LOCATIONS.map((location) => (
          <option key={location}>{location}</option>
        ))}
      </Select>
    </Field>
  );
}
