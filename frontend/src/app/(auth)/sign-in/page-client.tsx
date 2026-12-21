"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

import { AuthFrame } from "@/components/layout/auth-frame";
import { PublicShell } from "@/components/shells";

const SignInForm = dynamic(() => import("./sign-in-form").then((module) => module.SignInForm), {
  ssr: false,
  loading: () => <p className="text-secondary">Loading sign in...</p>,
});

export default function SignIn() {
  return (
    <PublicShell>
      <AuthFrame>
        <Suspense fallback={<p className="text-secondary">Loading sign in...</p>}>
          <SignInForm />
        </Suspense>
      </AuthFrame>
    </PublicShell>
  );
}
