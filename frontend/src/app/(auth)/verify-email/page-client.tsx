"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { Button, Note, SectionLabel } from "@/components/ui";
import { AuthFrame } from "@/components/layout/auth-frame";
import { PublicShell } from "@/components/shells";
import { resendVerification, useAuth, verifyEmail } from "@/services/auth";
import { USE_MOCKS } from "@/services/config";
import { roleDashboardHref, safeNextPath } from "@/lib/auth-redirect";

const RESEND_SECONDS = 30;

function VerifyEmailView() {
  const params = useSearchParams();
  const token = params.get("token");
  const next = safeNextPath(params.get("next"));
  const router = useRouter();
  const { user, markEmailVerified } = useAuth();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const destination = next || (user ? roleDashboardHref(user.activeRole) : "/sign-in");

  function finish() {
    markEmailVerified();
    router.push(destination);
  }

  const verifyMutation = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (result) => {
      if (result.ok) {
        finish();
      }
    },
  });
  const resendMutation = useMutation({
    mutationFn: resendVerification,
    onSuccess: () => setCooldown(RESEND_SECONDS),
  });
  const demoMutation = useMutation({
    mutationFn: () => verifyEmail("demo"),
    onSuccess: (result) => {
      if (result.ok) {
        finish();
      }
    },
  });

  return (
    <div>
      <SectionLabel label="EMAIL VERIFICATION" />
      <h1 className="mt-4 font-display text-[48px] leading-[1.02] sm:text-[56px]">
        Check your email
      </h1>
      <p className="mt-6 text-secondary">
        We sent a verification link to{" "}
        <span className="font-semibold text-ink">{user?.email ?? "your email address"}</span>.
      </p>
      <div className="mt-6 grid gap-3">
        {token && (
          <Button onClick={() => verifyMutation.mutate(token)} loading={verifyMutation.isPending}>
            VERIFY EMAIL
          </Button>
        )}
        <Button
          variant="outline"
          disabled={cooldown > 0}
          loading={resendMutation.isPending}
          onClick={() => resendMutation.mutate()}
        >
          {cooldown > 0 ? `RESEND EMAIL IN ${cooldown}S` : "RESEND EMAIL"}
        </Button>
        {USE_MOCKS && (
          <Button
            variant="ghost"
            loading={demoMutation.isPending}
            onClick={() => demoMutation.mutate()}
          >
            VERIFY NOW (DEMO)
          </Button>
        )}
      </div>
      {resendMutation.isSuccess && (
        <p className="mt-4 text-sm text-success" role="status">
          A fresh verification link has been sent.
        </p>
      )}
      {resendMutation.isError && (
        <p className="mt-4 text-sm text-danger" role="alert">
          We could not send a new link. Try again.
        </p>
      )}
      {verifyMutation.data && !verifyMutation.data.ok && (
        <p className="mt-4 text-sm text-danger" role="alert">
          This verification link has expired. Request a fresh link.
        </p>
      )}
      {verifyMutation.isError && (
        <p className="mt-4 text-sm text-danger" role="alert">
          We could not verify this link. Try again.
        </p>
      )}
      {USE_MOCKS && (
        <div className="mt-6">
          <Note>
            <strong>Demo mode.</strong> No email is sent; use “Verify now (demo)”.
          </Note>
        </div>
      )}
      <p className="mt-8 text-sm text-secondary">
        <Link href="/sign-in" className="underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmail() {
  return (
    <PublicShell>
      <AuthFrame>
        <Suspense fallback={<p className="text-secondary">Loading verification...</p>}>
          <VerifyEmailView />
        </Suspense>
      </AuthFrame>
    </PublicShell>
  );
}
