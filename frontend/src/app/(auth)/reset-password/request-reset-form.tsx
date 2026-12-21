"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

import { Button, ButtonLink, Field, Input, Note, SectionLabel } from "@/components/ui";
import { requestPasswordResetSchema } from "@/schemas/auth";
import { requestPasswordReset } from "@/services/auth";
import { USE_MOCKS } from "@/services/config";

type Values = z.infer<typeof requestPasswordResetSchema>;

export function RequestResetForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(requestPasswordResetSchema) });
  const mutation = useMutation({ mutationFn: requestPasswordReset });

  return (
    <div>
      <SectionLabel label="ACCOUNT RECOVERY" />
      <h1 className="mt-4 font-display text-[48px] leading-[1.02] sm:text-[56px]">
        Reset your password
      </h1>
      {mutation.isSuccess ? (
        <div className="mt-6 grid gap-4">
          <p className="text-secondary">
            If an account exists for that email, a reset link has been sent.
          </p>
          <ButtonLink href="/sign-in" className="justify-self-start">
            BACK TO SIGN IN
          </ButtonLink>
        </div>
      ) : (
        <form
          className="mt-8 grid gap-5"
          onSubmit={handleSubmit((values) => mutation.mutate(values.email))}
        >
          <Field label="Email" error={errors.email?.message}>
            <Input type="email" autoComplete="email" {...register("email")} />
          </Field>
          {mutation.isError && (
            <p className="text-sm text-danger" role="alert">
              We could not send the reset link. Try again.
            </p>
          )}
          <Button type="submit" className="w-full" loading={mutation.isPending}>
            SEND RESET LINK
          </Button>
        </form>
      )}
      {USE_MOCKS && (
        <div className="mt-6">
          <Note>
            <strong>Demo mode.</strong> No email is sent.
          </Note>
        </div>
      )}
      <p className="mt-8 text-sm text-secondary">
        <Link href="/sign-in" className="underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
