"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { AuthFrame } from "@/components/layout/auth-frame";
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
      <AuthFrame>
        <Suspense fallback={<p className="text-secondary">Loading recovery...</p>}>
          <ResetView />
        </Suspense>
      </AuthFrame>
    </PublicShell>
  );
}
