"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { AlertCircle } from "lucide-react";

import { Button, Field, Input, Note, PasswordInput, SectionLabel } from "@/components/ui";
import { signInSchema } from "@/schemas/auth";
import { DEMO_PASSWORD, useAuth } from "@/services/auth";
import { USE_MOCKS } from "@/services/config";
import { roleDashboardHref, safeNextPath } from "@/lib/auth-redirect";

export function SignInForm() {
  const router = useRouter();
  const next = safeNextPath(useSearchParams().get("next"));
  const { signIn, user, isLoading } = useAuth();
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof signInSchema>>({ resolver: zodResolver(signInSchema) });

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(next || roleDashboardHref(user.activeRole));
    }
  }, [isLoading, next, router, user]);

  if (isLoading || user) {
    return <p className="text-secondary">Restoring your account...</p>;
  }

  async function submit(values: z.infer<typeof signInSchema>) {
    try {
      const ok = await signIn(values.email, values.password);
      if (!ok) {
        setMessage("That email and password do not match.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in.");
    }
  }

  return (
    <div>
      <SectionLabel label="WELCOME BACK" />
      <h1 className="mt-4 font-display text-[48px] leading-[1.02] sm:text-[56px]">Sign in</h1>
      <form className="mt-8 grid gap-5" onSubmit={handleSubmit(submit)}>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput autoComplete="current-password" {...register("password")} />
        </Field>
        {message && (
          <p className="flex items-center gap-2 text-sm text-danger" role="alert">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{message}</span>
          </p>
        )}
        <Button type="submit" className="w-full" loading={isSubmitting}>
          SIGN IN
        </Button>
      </form>
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm text-secondary">
        <Link href="/sign-up" className="underline">
          Create an account
        </Link>
        <Link href="/reset-password" className="underline">
          Forgot password?
        </Link>
      </div>
      {USE_MOCKS && (
        <div className="mt-6">
          <Note>
            <strong>Demo mode.</strong> Use seeker@demo.com, employer@demo.com or both@demo.com with
            the password {DEMO_PASSWORD}.
          </Note>
        </div>
      )}
    </div>
  );
}
