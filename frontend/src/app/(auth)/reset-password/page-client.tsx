"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { PublicShell } from "@/components/shells";

import { NewPasswordForm } from "./new-password-form";
import { RequestResetForm } from "./request-reset-form";

function ResetView() {
  const token = useSearchParams().get("token");
  return token ? <NewPasswordForm token={token} /> : <RequestResetForm />;
}

export default function ResetPassword() {
  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-[440px] px-4 py-12 sm:px-6">
        <Suspense fallback={<p className="text-secondary">Loading recovery...</p>}>
          <ResetView />
        </Suspense>
      </div>
    </PublicShell>
  );
}
