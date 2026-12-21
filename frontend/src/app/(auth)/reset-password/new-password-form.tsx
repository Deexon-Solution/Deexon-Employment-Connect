"use client";

import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

import { Button, ButtonLink, Field, PasswordInput, SectionLabel } from "@/components/ui";
import { resetPasswordSchema } from "@/schemas/auth";
import { resetPassword } from "@/services/auth";

import { PasswordChecklist } from "../sign-up/password-checklist";

type Values = z.infer<typeof resetPasswordSchema>;

export function NewPasswordForm({ token }: { token: string }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const password = useWatch({ control, name: "newPassword" }) ?? "";
  const mutation = useMutation({
    mutationFn: (values: Values) => resetPassword(token, values.newPassword),
  });

  if (mutation.data?.ok) {
    return (
      <div>
        <SectionLabel label="ACCOUNT RECOVERY" />
        <h1 className="mt-4 font-display text-[48px] leading-[1.02] sm:text-[56px]">
          Password updated
        </h1>
        <p className="mt-6 text-secondary">Your password has been updated.</p>
        <ButtonLink href="/sign-in" className="mt-6">
          SIGN IN
        </ButtonLink>
      </div>
    );
  }

  return (
    <div>
      <SectionLabel label="ACCOUNT RECOVERY" />
      <h1 className="mt-4 font-display text-[48px] leading-[1.02] sm:text-[56px]">
        Choose a new password
      </h1>
      <form
        className="mt-8 grid gap-5"
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
      >
        <div className="grid gap-2">
          <Field label="New password" error={errors.newPassword?.message}>
            <PasswordInput autoComplete="new-password" {...register("newPassword")} />
          </Field>
          <PasswordChecklist value={password} />
        </div>
        <Field label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
        </Field>
        {mutation.data && !mutation.data.ok && (
          <p className="text-sm text-danger" role="alert">
            This reset link has expired. Request a new link.
          </p>
        )}
        {mutation.isError && (
          <p className="text-sm text-danger" role="alert">
            We could not update your password. Try again.
          </p>
        )}
        <Button type="submit" className="w-full" loading={mutation.isPending}>
          UPDATE PASSWORD
        </Button>
        {mutation.data && !mutation.data.ok && (
          <Link href="/reset-password" className="text-sm underline">
            Request a new link
          </Link>
        )}
      </form>
    </div>
  );
}
