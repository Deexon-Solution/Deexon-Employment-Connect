"use client";

import { useFormContext } from "react-hook-form";

import { Field, Input, Select, Textarea } from "@/components/ui";
import { JOB_CATEGORIES, JOB_LOCATIONS, JOB_TYPES } from "@/lib/job-filters";

import { DESCRIPTION_MAX_LENGTH } from "./job-form-values";
import type { JobFormValues } from "./job-form-values";

/** Collects the role title, category, place, closing date, and description. */
export function RoleFields() {
  const {
    register,
    formState: { errors },
  } = useFormContext<JobFormValues>();

  return (
    <div className="grid gap-7">
      <Field label="Job title" error={errors.title?.message}>
        <Input placeholder="For example: Caregiver" {...register("title")} />
      </Field>
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Category" error={errors.category?.message}>
          <Select {...register("category")}>
            <option value="">Choose a category</option>
            {JOB_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Job type" error={errors.jobType?.message}>
          <Select {...register("jobType")}>
            {JOB_TYPES.map((jobType) => (
              <option key={jobType} value={jobType}>
                {jobType}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="City" error={errors.city?.message}>
          <Select {...register("city")}>
            <option value="">Choose a city</option>
            {JOB_LOCATIONS.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Area" optional>
          <Input placeholder="For example: Wuse II" {...register("area")} />
        </Field>
      </div>
      <Field label="Closing date" error={errors.closingDate?.message}>
        <Input type="date" {...register("closingDate")} />
      </Field>
      <Field label="Description" error={errors.description?.message}>
        <Textarea
          placeholder="Describe the work, the hours, and who will do it well."
          showCount
          maxLength={DESCRIPTION_MAX_LENGTH}
          {...register("description")}
        />
      </Field>
    </div>
  );
}
