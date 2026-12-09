"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button, Checkbox, Field, Input, PasswordInput, PrefixInput } from "@/components/ui";
import { employerSignUpSchema } from "@/schemas/auth";
import { DUPLICATE_EMAIL_MESSAGE, useAuth } from "@/services/auth";

import { PasswordChecklist } from "./password-checklist";
import { SignUpError } from "./sign-up-error";
import { normalizePhone } from "./sign-up-utils";

type Values = z.infer<typeof employerSignUpSchema>;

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

export function EmployerSignUpForm() {
  const router = useRouter();
  const { registerEmployer } = useAuth();
  const [message, setMessage] = useState("");
  const [duplicate, setDuplicate] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(employerSignUpSchema),
    defaultValues: {
      businessName: "",
      fullName: "",
      email: "",
      phone: "",
      password: "",
      terms: false,
    },
  });
  const password = useWatch({ control, name: "password" }) ?? "";

  async function submit(values: Values) {
    setMessage("");
    setDuplicate(false);
    try {
      const ok = await registerEmployer(values);
      if (!ok) {
        setMessage("Could not create your account. Try again.");
        return;
      }
      router.push("/verify-email?next=/employer/setup");
    } catch (error) {
      if (error instanceof Error && error.message === DUPLICATE_EMAIL_MESSAGE) {
        setDuplicate(true);
        return;
      }
      setMessage(error instanceof Error ? error.message : "Could not create your account.");
    }
  }

  return (
    <form className="mt-8 grid gap-5" onSubmit={handleSubmit(submit)}>
      <Link href="/sign-up" className="w-fit text-sm font-semibold underline underline-offset-4">
        ← Change
      </Link>
      <Field label="Business name" error={errors.businessName?.message}>
        <Input autoComplete="organization" {...register("businessName")} />
      </Field>
      <Field label="Your full name" error={errors.fullName?.message}>
        <Input autoComplete="name" {...register("fullName")} />
      </Field>
      <Field label="Work email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>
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
      <SignUpError duplicate={duplicate} message={message} />
      <Button type="submit" className="w-full" loading={isSubmitting}>
        CREATE EMPLOYER ACCOUNT
      </Button>
    </form>
  );
}
