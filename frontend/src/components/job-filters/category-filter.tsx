"use client";

import { Field, Select } from "@/components/ui";
import { JOB_CATEGORIES } from "@/lib/job-filters";

export function CategoryFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label="Category">
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All categories</option>
        {JOB_CATEGORIES.map((category) => (
          <option key={category}>{category}</option>
        ))}
      </Select>
    </Field>
  );
}
