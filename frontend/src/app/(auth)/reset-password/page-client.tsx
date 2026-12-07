"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { requestPasswordReset, resetPassword } from "@/services/auth";
import { requestPasswordResetSchema, resetPasswordSchema } from "@/schemas/auth";
import { Button, ButtonLink, Card, Field, Input, PasswordInput } from "@/components/ui";
import { PublicShell } from "@/components/shells";

type RequestValues = z.infer<typeof requestPasswordResetSchema>;
type ResetValues = z.infer<typeof resetPasswordSchema>;

function ResetForm() {
  const token = useSearchParams().get("token");
  const requestForm = useForm<RequestValues>({ resolver: zodResolver(requestPasswordResetSchema) });
  const resetForm = useForm<ResetValues>({ resolver: zodResolver(resetPasswordSchema) });
  const requestMutation = useMutation({ mutationFn: requestPasswordReset });
  const resetMutation = useMutation({
    mutationFn: ({ token, newPassword }: { token: string; newPassword: string }) =>
      resetPassword(token, newPassword),
  });

  if (token) {
    return (
      <Card>
        <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
          Account recovery
        </p>
        <h1 className="my-4 text-3xl">Choose a new password</h1>
        {resetMutation.data?.ok ? (
          <div>
            <p className="text-secondary">Your password has been updated.</p>
            <ButtonLink href="/sign-in" className="mt-6">
              Sign in
            </ButtonLink>
          </div>
        ) : (
          <form
            className="grid gap-4"
            onSubmit={resetForm.handleSubmit((values) =>
              resetMutation.mutate({ token, newPassword: values.newPassword }),
            )}
          >
            <Field label="New password" error={resetForm.formState.errors.newPassword?.message}>
              <PasswordInput autoComplete="new-password" {...resetForm.register("newPassword")} />
            </Field>
            <Field
              label="Confirm password"
              error={resetForm.formState.errors.confirmPassword?.message}
            >
              <PasswordInput
                autoComplete="new-password"
                {...resetForm.register("confirmPassword")}
              />
            </Field>
            {resetMutation.data && !resetMutation.data.ok && (
              <p className="text-sm text-danger" role="alert">
                This reset link has expired. Request a new link.
              </p>
            )}
            {resetMutation.isError && (
              <p className="text-sm text-danger" role="alert">
                We could not update your password. Try again.
              </p>
            )}
            <Button type="submit" loading={resetMutation.isPending}>
              Update password
            </Button>
            {resetMutation.data && !resetMutation.data.ok && (
              <Link href="/reset-password" className="text-sm underline">
                Request a new link
              </Link>
            )}
          </form>
        )}
        <p className="mt-5 text-sm text-muted">Demo mode: no email is sent.</p>
      </Card>
    );
  }

  return (
    <Card>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
        Account recovery
      </p>
      <h1 className="my-4 text-3xl">Reset your password</h1>
      {requestMutation.isSuccess ? (
        <div>
          <p className="text-secondary">
            If an account exists for that email, a reset link has been sent.
          </p>
          <ButtonLink href="/sign-in" className="mt-6">
            Back to sign in
          </ButtonLink>
        </div>
      ) : (
        <form
          className="grid gap-4"
          onSubmit={requestForm.handleSubmit((values) => requestMutation.mutate(values.email))}
        >
          <Field label="Email" error={requestForm.formState.errors.email?.message}>
            <Input type="email" autoComplete="email" {...requestForm.register("email")} />
          </Field>
          {requestMutation.isError && (
            <p className="text-sm text-danger" role="alert">
              We could not send the reset link. Try again.
            </p>
          )}
          <Button type="submit" loading={requestMutation.isPending}>
            Send reset link
          </Button>
        </form>
      )}
      <p className="mt-5 text-sm text-muted">Demo mode: no email is sent.</p>
    </Card>
  );
}

export default function ResetPassword() {
  return (
    <PublicShell>
      <div className="mx-auto grid min-h-[70vh] max-w-lg items-center px-4 py-10">
        <Suspense
          fallback={
            <Card>
              <p>Loading recovery...</p>
            </Card>
          }
        >
          <ResetForm />
        </Suspense>
      </div>
    </PublicShell>
  );
}
