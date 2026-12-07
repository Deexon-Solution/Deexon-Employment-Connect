"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button, Field, Input, PasswordInput } from "@/components/ui";
import { seekerSignUpSchema } from "@/schemas/auth";
import { useAuth } from "@/services/auth";

type Values = z.infer<typeof seekerSignUpSchema>;

export function SignUpForm({ onChooseRole }: { onChooseRole: () => void }) {
  const [message, setMessage] = useState("");
  const router = useRouter();
  const { registerSeeker } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(seekerSignUpSchema),
    defaultValues: { terms: false },
  });

  async function submit(values: Values) {
    try {
      const ok = await registerSeeker(values);
      if (!ok) {
        setMessage("Could not create your account. Try again.");
        return;
      }
      router.push("/verify-email");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not create your account. Try again.",
      );
    }
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit(submit)}>
      <Field label="Full name" error={errors.fullName?.message}>
        <Input autoComplete="name" {...register("fullName")} />
      </Field>
      <Field label="Email" error={errors.email?.message}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field
        label="Phone"
        hint="Use a Nigerian number, for example +2348012345678."
        error={errors.phone?.message}
      >
        <Input type="tel" autoComplete="tel" {...register("phone")} />
      </Field>
      <Field label="Password" error={errors.password?.message}>
        <PasswordInput autoComplete="new-password" {...register("password")} />
      </Field>
      <Field label="Confirm password" error={errors.confirmPassword?.message}>
        <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
      </Field>
      <label className="flex items-start gap-3 text-sm text-secondary">
        <input type="checkbox" className="mt-1 size-4 accent-accent" {...register("terms")} />{" "}
        <span>
          I agree to the{" "}
          <Link className="underline" href="/terms">
            Terms
          </Link>{" "}
          and{" "}
          <Link className="underline" href="/privacy">
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      {errors.terms && <p className="text-sm text-danger">{errors.terms.message}</p>}
      {message && (
        <p className="text-sm text-danger" role="alert">
          {message}
        </p>
      )}
      <Button type="submit" loading={isSubmitting}>
        Create account
      </Button>
      <button type="button" className="text-sm text-secondary underline" onClick={onChooseRole}>
        Choose a different role
      </button>
    </form>
  );
}
