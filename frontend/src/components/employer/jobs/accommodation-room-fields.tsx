"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { Field, Input, PrefixInput, RadioGroup } from "@/components/ui";
import type { Accommodation } from "@/types";

import { getAccommodationMessage } from "./accommodation-errors";
import type { JobFormValues } from "./job-form-values";

/** Collects the room type, cost, and distance answers for included accommodation. */
export function AccommodationRoomFields() {
  const {
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<JobFormValues>();
  const accommodation = useWatch({ control, name: "accommodation" }) ?? {};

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
    <>
      <Field label="Room type" error={getAccommodationMessage(errors.accommodation, "sharing")}>
        <RadioGroup
          options={[
            { value: "shared", label: "Shared" },
            { value: "private", label: "Private" },
          ]}
          value={accommodation.sharing}
          onChange={handleSharingChange}
        />
      </Field>
      <Field label="Cost" error={getAccommodationMessage(errors.accommodation, "cost")}>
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
          error={getAccommodationMessage(errors.accommodation, "deductionAmount")}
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
      <Field
        label="Distance to work"
        error={getAccommodationMessage(errors.accommodation, "distance")}
      >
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
        <Field
          label="Distance in km"
          error={getAccommodationMessage(errors.accommodation, "distanceKm")}
        >
          <Input
            type="number"
            min={0}
            inputMode="decimal"
            value={accommodation.distanceKm ?? ""}
            onChange={handleDistanceKmChange}
          />
        </Field>
      )}
    </>
  );
}
