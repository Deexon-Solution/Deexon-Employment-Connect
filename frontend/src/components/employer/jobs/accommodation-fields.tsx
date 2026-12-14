"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { Field, Note, RadioGroup } from "@/components/ui";

import { getAccommodationMessage } from "./accommodation-errors";
import { AccommodationIncludedFields } from "./accommodation-included-fields";
import { AccommodationRoomFields } from "./accommodation-room-fields";
import type { JobFormValues } from "./job-form-values";

/** Asks whether the job includes accommodation before collecting its details. */
export function AccommodationFields() {
  const {
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const accommodation = useWatch({ control, name: "accommodation" }) ?? {};

  /** Stores the yes or no answer and clears stale accommodation errors. */
  function handleProvidedChange(value: string) {
    const provided = value === "yes";
    setValue("accommodation.provided", provided, { shouldDirty: true });
    if (provided) {
      if (accommodation.meals === undefined) {
        setValue("accommodation.meals", false, { shouldDirty: true });
      }
      if (accommodation.utilities === undefined) {
        setValue("accommodation.utilities", false, { shouldDirty: true });
      }
      if (accommodation.transport === undefined) {
        setValue("accommodation.transport", false, { shouldDirty: true });
      }
    }
    clearErrors("accommodation");
  }

  return (
    <div className="grid gap-7">
      <Field
        label="Does this job include accommodation?"
        error={getAccommodationMessage(errors.accommodation, "provided")}
      >
        <RadioGroup
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
          value={
            accommodation.provided === undefined ? undefined : accommodation.provided ? "yes" : "no"
          }
          onChange={handleProvidedChange}
        />
      </Field>
      {accommodation.provided && (
        <>
          <AccommodationRoomFields />
          <AccommodationIncludedFields />
        </>
      )}
      {accommodation.provided === false && (
        <Note>Seekers can filter by accommodation. Jobs without it still appear in search.</Note>
      )}
    </div>
  );
}
