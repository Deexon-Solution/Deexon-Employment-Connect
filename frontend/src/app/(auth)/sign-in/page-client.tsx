"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import { Card } from "@/components/ui";
import { PublicShell } from "@/components/shells";

const SignInForm = dynamic(() => import("./sign-in-form").then((module) => module.SignInForm), {
  ssr: false,
  loading: () => (
    <Card>
      <p>Loading sign in...</p>
    </Card>
  ),
});

export default function SignIn() {
  return (
    <PublicShell>
      <div className="mx-auto grid min-h-[70vh] max-w-lg items-center px-4 py-10 sm:px-6">
        <Suspense
          fallback={
            <Card>
              <p>Loading sign in...</p>
            </Card>
          }
        >
          <SignInForm />
        </Suspense>
      </div>
    </PublicShell>
  );
}
