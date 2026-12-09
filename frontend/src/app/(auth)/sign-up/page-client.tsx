"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

import { SectionLabel } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { roleDashboardHref } from "@/lib/auth-redirect";
import { useAuth } from "@/services/auth";

import { SignUpForm } from "./sign-up-form";
import { SignUpRoleChoice } from "./sign-up-role-choice";

function SignUpView() {
  const params = useSearchParams();
  const roleParam = params.get("role");
  const role = roleParam === "seeker" || roleParam === "employer" ? roleParam : null;
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user?.emailVerified) {
      router.replace(roleDashboardHref(user.activeRole));
    }
  }, [isLoading, router, user]);

  if (isLoading) {
    return <p className="text-secondary">Restoring your account...</p>;
  }
  if (user?.emailVerified) {
    return <p className="text-secondary">Redirecting to your dashboard...</p>;
  }

  return (
    <div>
      <SectionLabel label="CREATE AN ACCOUNT" />
      <h1 className="mt-4 font-display text-[56px] uppercase leading-[0.9]">JOIN DX CONNECT</h1>
      {role ? <SignUpForm role={role} /> : <SignUpRoleChoice />}
      <p className="mt-8 text-sm text-secondary">
        Already have an account?{" "}
        <Link href="/sign-in" className="underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignUp() {
  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        <Suspense fallback={<p className="text-secondary">Loading sign up...</p>}>
          <SignUpView />
        </Suspense>
      </div>
    </PublicShell>
  );
}
