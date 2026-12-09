"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";

import { PublicShell } from "@/components/shells";

const SignInForm = dynamic(() => import("./sign-in-form").then((module) => module.SignInForm), {
  ssr: false,
  loading: () => <p className="text-secondary">Loading sign in...</p>,
});

export default function SignIn() {
  return (
    <PublicShell>
      <div className="mx-auto grid min-h-[70vh] w-full max-w-[440px] items-center px-4 py-12 sm:px-6">
        <Suspense fallback={<p className="text-secondary">Loading sign in...</p>}>
          <SignInForm />
        </Suspense>
      </div>
    </PublicShell>
  );
}
