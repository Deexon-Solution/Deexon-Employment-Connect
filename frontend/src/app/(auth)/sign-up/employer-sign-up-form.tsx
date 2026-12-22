"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";

import { Button, Checkbox, Field, Input, PasswordInput, PrefixInput } from "@/components/ui";
import { employerSignUpSchema } from "@/schemas/auth";
import { DUPLICATE_EMAIL_MESSAGE, useAuth } from "@/services/auth";

import { EmployerEmailField } from "./employer-email-field";
import { PasswordChecklist } from "./password-checklist";
import { SignUpError } from "./sign-up-error";
import { normalizePhone } from "./sign-up-utils";

type EmployerSignUpFields = z.infer<typeof employerSignUpSchema>;

const EMPLOYER_SIGN_UP_DEFAULTS: EmployerSignUpFields = {
  businessName: "",
  fullName: "",
  email: "",
  phone: "",
  password: "",
  terms: false,
};

const termsLabel = (
  <>
    I agree to the{" "}
    <Link className="underline" href="/terms">
      Terms
    </Link>{" "}
    and{" "}
    <Link className="underline" href="/privacy">
      Privacy Policy
    </Link>
    .
  </>
);

/** Registers an employer and sends them to email verification before business setup. */
export function EmployerSignUpForm() {
  const router = useRouter();
  const { registerEmployer } = useAuth();
  const [message, setMessage] = useState("");
  const [hasDuplicateEmail, setHasDuplicateEmail] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<EmployerSignUpFields>({
    resolver: zodResolver(employerSignUpSchema),
    defaultValues: EMPLOYER_SIGN_UP_DEFAULTS,
  });
  const password = useWatch({ control, name: "password" }) ?? "";

  /** Preserves the form when registration fails so the employer can correct and retry it. */
  async function handleSignUp(fields: EmployerSignUpFields) {
    setMessage("");
    setHasDuplicateEmail(false);
    try {
      const isRegistered = await registerEmployer(fields);
      if (!isRegistered) {
        setMessage("Could not create your account. Try again.");
        return;
      }
      router.push(`/verify-email?email=${encodeURIComponent(fields.email)}&next=/employer/setup`);
    } catch (error) {
      if (error instanceof Error && error.message === DUPLICATE_EMAIL_MESSAGE) {
        setHasDuplicateEmail(true);
        return;
      }
      setMessage(error instanceof Error ? error.message : "Could not create your account.");
    }
  }

  return (
    <form className="mt-8 grid gap-5" onSubmit={handleSubmit(handleSignUp)}>
      <Link href="/sign-up" className="w-fit text-sm font-semibold underline underline-offset-4">
        ← Change
      </Link>
      <Field label="Business name" error={errors.businessName?.message}>
        <Input autoComplete="organization" {...register("businessName")} />
      </Field>
      <Field label="Your full name" error={errors.fullName?.message}>
        <Input autoComplete="name" {...register("fullName")} />
      </Field>
      <EmployerEmailField control={control} onFocusEmail={() => setFocus("email")} />
      <Field label="Phone" hint="Nigerian mobile number" error={errors.phone?.message}>
        <PrefixInput
          prefix="+234"
          inputMode="tel"
          autoComplete="tel-national"
          {...register("phone", { setValueAs: normalizePhone })}
        />
      </Field>
      <div className="grid gap-2">
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput autoComplete="new-password" {...register("password")} />
        </Field>
        <PasswordChecklist value={password} />
      </div>
      <div className="grid gap-1">
        <Checkbox label={termsLabel} aria-invalid={Boolean(errors.terms)} {...register("terms")} />
        {errors.terms && (
          <p className="text-sm text-danger" role="alert">
            {errors.terms.message}
          </p>
        )}
      </div>
      <SignUpError duplicate={hasDuplicateEmail} message={message} />
      <Button type="submit" className="w-full" loading={isSubmitting}>
        CREATE EMPLOYER ACCOUNT
      </Button>
    </form>
  );
}
