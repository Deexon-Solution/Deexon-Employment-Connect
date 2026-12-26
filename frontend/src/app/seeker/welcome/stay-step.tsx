"use client";

import { Field, Input, RadioGroup } from "@/components/ui";
import type { SeekerProfile } from "@/types";

import type { StepErrors } from "./types";

export function StayStep({
  draft,
  onChange,
  errors,
}: {
  draft: SeekerProfile;
  onChange: (patch: Partial<SeekerProfile>) => void;
  errors: StepErrors;
}) {
  return (
    <div className="grid gap-5">
      <Field label="Do you need accommodation with your job?">
        <RadioGroup
          name="needs-accommodation"
          options={[
            { value: "yes", label: "Yes" },
            { value: "no", label: "No" },
          ]}
          value={draft.needsAccommodation ? "yes" : "no"}
          onChange={(value) => onChange({ needsAccommodation: value === "yes" })}
        />
      </Field>
      {draft.needsAccommodation && (
        <>
          <Field label="Sharing preference">
            <RadioGroup
              name="accommodation-sharing"
              options={[
                { value: "shared_ok", label: "Shared is fine" },
                { value: "private_only", label: "Private only" },
                { value: "either", label: "Either" },
              ]}
              value={draft.accommodationSharing}
              onChange={(value) =>
                onChange({ accommodationSharing: value as SeekerProfile["accommodationSharing"] })
              }
            />
          </Field>
          <Field label="How far from work?">
            <RadioGroup
              name="accommodation-distance"
              options={[
                { value: "on_site", label: "On site" },
                { value: "walking", label: "Walking distance" },
                { value: "km", label: "Up to a distance" },
              ]}
              value={draft.maxDistanceKind}
              onChange={(value) =>
                onChange({ maxDistanceKind: value as SeekerProfile["maxDistanceKind"] })
              }
            />
          </Field>
          {draft.maxDistanceKind === "km" && (
            <Field label="Maximum distance (km)" error={errors.maxDistanceKm}>
              <Input
                type="number"
                min="1"
                inputMode="numeric"
                placeholder="e.g. 10"
                // 0 means "not chosen yet": show an empty box instead of a 0 that looks filled in.
                value={draft.maxDistanceKm || ""}
                aria-invalid={Boolean(errors.maxDistanceKm)}
                onChange={(event) => onChange({ maxDistanceKm: Number(event.target.value) })}
              />
            </Field>
          )}
        </>
      )}
    </div>
  );
}
