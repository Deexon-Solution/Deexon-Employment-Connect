"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signInSchema } from "@/schemas/auth";
import { useAuth } from "@/services/auth";
import { Button, Card, Field, Input, PasswordInput } from "@/components/ui";
import { roleDashboardHref } from "@/lib/auth-redirect";

function safeNextPath(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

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

  async function submit(v: z.infer<typeof signInSchema>) {
    try {
      const ok = await signIn(v.email, v.password);
      if (!ok) {
        setMessage("Email or password is incorrect.");
        return;
      }
      const path =
        next ||
        (v.email === "admin@demo.com"
          ? "/admin/approvals"
          : v.email === "employer@demo.com"
            ? "/employer"
            : "/seeker/dashboard");
      router.push(path);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to sign in.");
    }
  }

  return (
    <Card>
      <p className="mb-2 font-mono text-xs uppercase tracking-[.18em] text-accent-text">
        Welcome back
      </p>
      <h1 className="mb-6 text-3xl">Sign in</h1>
      <form className="grid gap-4" onSubmit={handleSubmit(submit)}>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput autoComplete="current-password" {...register("password")} />
        </Field>
        {message && (
          <p className="text-sm text-danger" role="alert">
            {message}
          </p>
        )}
        <Button type="submit" loading={isSubmitting}>
          Sign in
        </Button>
      </form>
      <div className="mt-5 flex justify-between text-sm text-secondary">
        <Link href="/sign-up" className="underline">
          Create account
        </Link>
        <Link href="/reset-password" className="underline">
          Reset password
        </Link>
      </div>
      {process.env.NODE_ENV === "development" && (
        <p className="mt-4 rounded-lg bg-accent-soft p-3 text-sm text-accent-soft-text">
          Demo mode: no backend connected. Password: Password123!
        </p>
      )}
    </Card>
  );
}
