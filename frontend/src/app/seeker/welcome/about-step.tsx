"use client";

import { Field, Input, PrefixInput } from "@/components/ui";
import type { SeekerProfile } from "@/types";

import type { StepErrors } from "./types";

/** Turns what was typed (with or without the leading 0 or +234) into +234XXXXXXXXXX. */
function toInternational(typed: string) {
  const digits = typed.replace(/\D/g, "").replace(/^234/, "").replace(/^0/, "").slice(0, 10);
  return digits ? `+234${digits}` : "";
}

function localPhone(phone: string) {
  return phone.replace(/^\+234/, "").replace(/^0/, "");
}

export function AboutStep({
  draft,
  onChange,
  errors,
}: {
  draft: SeekerProfile;
  onChange: (patch: Partial<SeekerProfile>) => void;
  errors: StepErrors;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" error={errors.fullName}>
        <Input
          value={draft.fullName}
          autoComplete="name"
          aria-invalid={Boolean(errors.fullName)}
          onChange={(event) => onChange({ fullName: event.target.value })}
        />
      </Field>
      <Field label="Phone number" hint="Nigerian mobile number" error={errors.phone}>
        <PrefixInput
          prefix="+234"
          inputMode="tel"
          autoComplete="tel-national"
          value={localPhone(draft.phone)}
          aria-invalid={Boolean(errors.phone)}
          onChange={(event) =>
            onChange({
              phone: toInternational(event.target.value),
            })
          }
        />
      </Field>
      <Field label="City" error={errors.location}>
        <Input
          value={draft.location}
          placeholder="Lagos"
          autoComplete="address-level2"
          aria-invalid={Boolean(errors.location)}
          onChange={(event) => onChange({ location: event.target.value })}
        />
      </Field>
      <Field label="Available from" error={errors.availableFrom}>
        <Input
          type="date"
          value={draft.availableFrom}
          aria-invalid={Boolean(errors.availableFrom)}
          onChange={(event) => onChange({ availableFrom: event.target.value })}
        />
      </Field>
    </div>
  );
}
