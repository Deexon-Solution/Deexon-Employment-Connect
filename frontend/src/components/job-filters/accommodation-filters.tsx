import { Field, Input, Select } from "@/components/ui";
import type { JobFilterValues } from "@/lib/job-filters";

export function AccommodationFilters({
  values,
  onChange,
}: {
  values: JobFilterValues;
  onChange: (values: Partial<JobFilterValues>) => void;
}) {
  return (
    <>
      <Field label="Accommodation">
        <Select
          value={values.accommodationProvided}
          onChange={(event) =>
            onChange({
              accommodationProvided: event.target.value as JobFilterValues["accommodationProvided"],
            })
          }
        >
          <option value="">Any accommodation</option>
          <option value="yes">Provided</option>
          <option value="no">Not provided</option>
        </Select>
      </Field>
      <Field label="Sharing">
        <Select
          value={values.accommodationSharing}
          onChange={(event) =>
            onChange({
              accommodationSharing: event.target.value as JobFilterValues["accommodationSharing"],
            })
          }
        >
          <option value="">Any sharing</option>
          <option value="shared">Shared</option>
          <option value="private">Private</option>
        </Select>
      </Field>
      <Field label="Accommodation cost">
        <Select
          value={values.accommodationCost}
          onChange={(event) =>
            onChange({
              accommodationCost: event.target.value as JobFilterValues["accommodationCost"],
            })
          }
        >
          <option value="">Any cost</option>
          <option value="free">Free</option>
          <option value="deducted">Deducted</option>
        </Select>
      </Field>
      <Field label="Distance">
        <Select
          value={values.distance}
          onChange={(event) =>
            onChange({ distance: event.target.value as JobFilterValues["distance"] })
          }
        >
          <option value="">Any distance</option>
          <option value="on_site">On-site</option>
          <option value="walking">Walking distance</option>
          <option value="km">Up to a distance</option>
        </Select>
      </Field>
      {values.distance === "km" && (
        <Field label="Maximum distance (km)">
          <Input
            type="number"
            min={1}
            max={50}
            placeholder="e.g. 5"
            value={values.maxDistanceKm}
            onChange={(event) => onChange({ maxDistanceKm: event.target.value })}
          />
        </Field>
      )}
    </>
  );
}
