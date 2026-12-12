"use client";

import { useController, useFormContext } from "react-hook-form";

import { Field, Input, PrefixInput } from "@/components/ui";
import type { BusinessSetupInput } from "@/types";

const NIGERIA_CALLING_CODE = "+234";

/** Displays a national number without repeating the visible country prefix. */
function formatNationalPhone(phone: string) {
  return phone.replace(/^\+?234/, "").replace(/^0/, "");
}

/** Collects the business contact and stores a single Nigerian prefix even when pasted. */
export function ContactFields() {
  const { control, register, formState } = useFormContext<BusinessSetupInput>();
  const { errors } = formState;
  const { field: phone } = useController({ control, name: "contactPhone" });

  return (
    <div className="grid gap-5">
      <Field label="Contact person" error={errors.contactName?.message}>
        <Input id="contactName" autoComplete="name" required {...register("contactName")} />
      </Field>
      <div className="grid items-start gap-5 sm:grid-cols-2 sm:gap-7">
        <Field
          label="Phone"
          hint="Nigerian phone number (+234)"
          error={errors.contactPhone?.message}
        >
          <PrefixInput
            {...phone}
            id={phone.name}
            prefix={NIGERIA_CALLING_CODE}
            type="tel"
            autoComplete="tel-national"
            required
            value={formatNationalPhone(phone.value)}
            onChange={(event) => {
              const national = formatNationalPhone(event.target.value.replace(/[\s()-]/g, ""));
              phone.onChange(national ? `${NIGERIA_CALLING_CODE}${national}` : "");
            }}
          />
        </Field>
        <Field label="Email" error={errors.contactEmail?.message}>
          <Input
            id="contactEmail"
            type="email"
            autoComplete="email"
            required
            {...register("contactEmail")}
          />
        </Field>
      </div>
    </div>
  );
}
