"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { Field, Input, Note, PrefixInput, RadioGroup, Switch } from "@/components/ui";
import type { Accommodation } from "@/types";

import type { JobAccommodationValues, JobFormValues } from "./job-form-values";

type AccommodationFieldErrors = Partial<
  Record<keyof JobAccommodationValues, { message?: string } | undefined>
>;

/** Reads one accommodation error message keyed by its form field. */
function getAccommodationMessage(
  errorsField: unknown,
  field: keyof JobAccommodationValues,
): string | undefined {
  const roomErrors = errorsField as AccommodationFieldErrors | undefined;
  return roomErrors?.[field]?.message;
}

/** Collects the required accommodation answers one question at a time. */
export function AccommodationFields() {
  const {
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const accommodation = useWatch({ control, name: "accommodation" }) ?? {};
  const roomErrors = errors.accommodation;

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

  /** Stores the room type and clears stale accommodation errors. */
  function handleSharingChange(value: string) {
    setValue("accommodation.sharing", value as Accommodation["sharing"], { shouldDirty: true });
    clearErrors("accommodation");
  }

  /** Stores the cost choice and clears stale accommodation errors. */
  function handleCostChange(value: string) {
    setValue("accommodation.cost", value as Accommodation["cost"], { shouldDirty: true });
    clearErrors("accommodation");
  }

  /** Stores the distance choice and clears stale accommodation errors. */
  function handleDistanceChange(value: string) {
    setValue("accommodation.distance", value as Accommodation["distance"], {
      shouldDirty: true,
    });
    clearErrors("accommodation");
  }

  /** Stores a numeric amount, clearing the value when the input is empty. */
  function handleAmountChange(event: React.ChangeEvent<HTMLInputElement>) {
    const parsed = event.target.valueAsNumber;
    setValue("accommodation.deductionAmount", Number.isFinite(parsed) ? parsed : undefined, {
      shouldDirty: true,
    });
  }

  /** Stores the distance in kilometres, clearing it when the input is empty. */
  function handleDistanceKmChange(event: React.ChangeEvent<HTMLInputElement>) {
    const parsed = event.target.valueAsNumber;
    setValue("accommodation.distanceKm", Number.isFinite(parsed) ? parsed : undefined, {
      shouldDirty: true,
    });
  }

  return (
    <div className="grid gap-7">
      <Field
        label="Does this job include accommodation?"
        error={getAccommodationMessage(roomErrors, "provided")}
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
          <Field label="Room type" error={getAccommodationMessage(roomErrors, "sharing")}>
            <RadioGroup
              options={[
                { value: "shared", label: "Shared" },
                { value: "private", label: "Private" },
              ]}
              value={accommodation.sharing}
              onChange={handleSharingChange}
            />
          </Field>
          <Field label="Cost" error={getAccommodationMessage(roomErrors, "cost")}>
            <RadioGroup
              options={[
                { value: "free", label: "Free" },
                { value: "deducted", label: "Deducted from salary" },
              ]}
              value={accommodation.cost}
              onChange={handleCostChange}
            />
          </Field>
          {accommodation.cost === "deducted" && (
            <Field
              label="Amount deducted each month"
              error={getAccommodationMessage(roomErrors, "deductionAmount")}
            >
              <PrefixInput
                prefix="₦"
                type="number"
                min={0}
                inputMode="decimal"
                value={accommodation.deductionAmount ?? ""}
                onChange={handleAmountChange}
              />
            </Field>
          )}
          <Field label="Distance to work" error={getAccommodationMessage(roomErrors, "distance")}>
            <RadioGroup
              options={[
                { value: "on_site", label: "On site" },
                { value: "walking", label: "Walking distance" },
                { value: "km", label: "A distance in km" },
              ]}
              value={accommodation.distance}
              onChange={handleDistanceChange}
            />
          </Field>
          {accommodation.distance === "km" && (
            <Field label="Distance in km" error={getAccommodationMessage(roomErrors, "distanceKm")}>
              <Input
                type="number"
                min={0}
                inputMode="decimal"
                value={accommodation.distanceKm ?? ""}
                onChange={handleDistanceKmChange}
              />
            </Field>
          )}
          <Field label="Included">
            <div className="grid gap-1">
              <Switch
                label="Meals"
                checked={!!accommodation.meals}
                onChange={(checked) =>
                  setValue("accommodation.meals", checked, { shouldDirty: true })
                }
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
          </Field>
        </>
      )}
      {accommodation.provided === false && (
        <Note>Seekers can filter by accommodation. Jobs without it still appear in search.</Note>
      )}
    </div>
  );
}
