"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { SignUpForm } from "@/app/(auth)/sign-up/sign-up-form";
import { SignUpRoleChoice } from "@/app/(auth)/sign-up/sign-up-role-choice";
import { roleDashboardHref } from "@/lib/auth-redirect";
import { useAuth } from "@/services/auth";

export default function SignUp() {
  const [role, setRole] = useState<"choice" | "seeker">("choice");
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(roleDashboardHref(user.activeRole));
    }
  }, [isLoading, router, user]);

  if (isLoading || user) {
    return (
      <PublicShell>
        <div className="mx-auto grid min-h-[70vh] max-w-lg place-items-center px-4">
          <p className="text-secondary">Restoring your account...</p>
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div className="mx-auto grid min-h-[70vh] max-w-lg items-center px-4 py-10 sm:px-6">
        <Card>
          <p className="mb-2 font-mono text-xs uppercase tracking-[.18em] text-accent-text">
            Create account
          </p>
          <h1 className="mb-6 text-3xl">Join Deexon</h1>
          {role === "choice" ? (
            <SignUpRoleChoice onChooseSeeker={() => setRole("seeker")} />
          ) : (
            <SignUpForm onChooseRole={() => setRole("choice")} />
          )}
          <p className="mt-6 text-sm text-secondary">
            Already registered?{" "}
            <Link href="/sign-in" className="underline">
              Sign in
            </Link>
          </p>
          {process.env.NODE_ENV === "development" && (
            <p className="mt-4 rounded-lg bg-accent-soft p-3 text-sm text-accent-soft-text">
              Demo mode: no backend connected. Try seeker@demo.com, both@demo.com,
              employer@demo.com, or admin@demo.com with Password123!.
            </p>
          )}
        </Card>
      </div>
    </PublicShell>
  );
}
