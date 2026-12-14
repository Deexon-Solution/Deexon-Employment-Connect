"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { Switch } from "@/components/ui";

import type { JobFormValues } from "./job-form-values";

/** Collects which extras come with the accommodation. */
export function AccommodationIncludedFields() {
  const { control, setValue } = useFormContext<JobFormValues>();
  const accommodation = useWatch({ control, name: "accommodation" }) ?? {};

  return (
    <fieldset className="grid gap-2">
      <legend className="text-[13px] font-semibold text-ink">Included</legend>
      <div className="grid gap-1">
        <Switch
          label="Meals"
          checked={!!accommodation.meals}
          onChange={(checked) => setValue("accommodation.meals", checked, { shouldDirty: true })}
        />
        <Switch
          label="Utilities"
          checked={!!accommodation.utilities}
          onChange={(checked) =>
            setValue("accommodation.utilities", checked, { shouldDirty: true })
          }
        />
        <Switch
          label="Transport"
          checked={!!accommodation.transport}
          onChange={(checked) =>
            setValue("accommodation.transport", checked, { shouldDirty: true })
          }
        />
      </div>
    </fieldset>
  );
}
