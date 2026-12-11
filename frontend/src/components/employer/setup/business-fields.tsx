"use client";

import { useFormContext, useWatch } from "react-hook-form";

import { Field, Input, Select, Textarea } from "@/components/ui";
import type { BusinessSetupInput } from "@/types";

import { includeSavedOption, INDUSTRIES, NIGERIAN_STATES } from "./setup-options";

const DESCRIPTION_LIMIT_CHARACTERS = 600;
const FIELD_PAIR_CLASSES = "grid items-start gap-5 sm:grid-cols-2 sm:gap-7";

/** Collects the business identity and address without clearing them when the step unmounts. */
export function BusinessFields() {
  const { register, control, getValues, formState } = useFormContext<BusinessSetupInput>();
  const { errors } = formState;
  const description = useWatch({ control, name: "description" });
  const industries = includeSavedOption(INDUSTRIES, getValues("industry"));
  const states = includeSavedOption(NIGERIAN_STATES, getValues("state"));

  return (
    <div className="grid gap-5">
      <Field label="Business name" error={errors.businessName?.message}>
        <Input
          id="businessName"
          autoComplete="organization"
          required
          {...register("businessName")}
        />
      </Field>
      <div className={FIELD_PAIR_CLASSES}>
        <Field label="Industry" error={errors.industry?.message}>
          <Select id="industry" required {...register("industry")}>
            <option value="">Choose your industry</option>
            {industries.map((industry) => (
              <option key={industry}>{industry}</option>
            ))}
          </Select>
        </Field>
        <Field
          label="Registration number"
          optional
          hint="Your CAC number, if registered"
          error={errors.registrationNumber?.message}
        >
          <Input
            id="registrationNumber"
            placeholder="RC 1234567"
            {...register("registrationNumber")}
          />
        </Field>
      </div>
      <div className="[&_textarea+p]:text-left">
        <Field label="What does your business do?" error={errors.description?.message}>
          <Textarea
            id="description"
            required
            value={description}
            showCount
            maxLength={DESCRIPTION_LIMIT_CHARACTERS}
            className="min-h-[122px]"
            {...register("description")}
          />
        </Field>
      </div>
      <Field label="Address" error={errors.address?.message}>
        <Input id="address" autoComplete="street-address" required {...register("address")} />
      </Field>
      <div className={FIELD_PAIR_CLASSES}>
        <Field label="City" error={errors.city?.message}>
          <Input id="city" autoComplete="address-level2" required {...register("city")} />
        </Field>
        <Field label="State" error={errors.state?.message}>
          <Select id="state" autoComplete="address-level1" required {...register("state")}>
            <option value="">Choose your state</option>
            {states.map((state) => (
              <option key={state}>{state}</option>
            ))}
          </Select>
        </Field>
      </div>
    </div>
  );
}
