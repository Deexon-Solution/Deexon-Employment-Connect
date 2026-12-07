"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useMutation } from "@tanstack/react-query";
import { resendVerification, useAuth, verifyEmail } from "@/services/auth";
import { Button, ButtonLink, Card } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { roleDashboardHref } from "@/lib/auth-redirect";

function VerifyEmailView() {
  const token = useSearchParams().get("token");
  const { user, markEmailVerified } = useAuth();
  const verifyMutation = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (result) => {
      if (result.ok) {
        markEmailVerified();
      }
    },
  });
  const resendMutation = useMutation({ mutationFn: resendVerification });
  const dashboardHref = roleDashboardHref(user?.activeRole);

  return (
    <PublicShell>
      <div className="mx-auto grid min-h-[70vh] max-w-lg items-center px-4 py-10">
        <Card>
          <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
            Email verification
          </p>
          {token ? (
            <>
              <h1 className="my-4 text-3xl">
                {verifyMutation.isPending
                  ? "Verifying your email"
                  : verifyMutation.data?.ok
                    ? "Email verified"
                    : verifyMutation.data
                      ? "Link expired"
                      : "Verify your email"}
              </h1>
              {verifyMutation.isPending ? (
                <p className="text-secondary">Checking your verification link...</p>
              ) : verifyMutation.data?.ok ? (
                <p className="text-secondary">Your account is ready to use.</p>
              ) : verifyMutation.data ? (
                <p className="text-secondary">
                  This verification link has expired. Request a fresh link to continue.
                </p>
              ) : (
                <p className="text-secondary">
                  Confirm your email address to finish setting up your account.
                </p>
              )}
              {verifyMutation.isError && (
                <p className="mt-4 text-sm text-danger" role="alert">
                  We could not verify this link. Try again.
                </p>
              )}
              {resendMutation.isSuccess && (
                <p className="mt-4 text-sm text-success" role="status">
                  A fresh verification link has been sent.
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {verifyMutation.data?.ok ? (
                  <ButtonLink href={user ? dashboardHref : "/sign-in"}>
                    {user ? "Go to dashboard" : "Sign in"}
                  </ButtonLink>
                ) : verifyMutation.data ? (
                  <Button
                    onClick={() => resendMutation.mutate()}
                    loading={resendMutation.isPending}
                  >
                    Send new link
                  </Button>
                ) : (
                  <Button
                    onClick={() => verifyMutation.mutate(token)}
                    loading={verifyMutation.isPending}
                  >
                    Verify email
                  </Button>
                )}
                {!verifyMutation.data?.ok && (
                  <ButtonLink href="/sign-in" variant="outline">
                    Back to sign in
                  </ButtonLink>
                )}
              </div>
            </>
          ) : (
            <>
              <h1 className="my-4 text-3xl">
                {resendMutation.isSuccess ? "Verification link sent" : "Check your inbox"}
              </h1>
              <p className="text-secondary">
                {resendMutation.isSuccess
                  ? "If your email needs verification, a fresh link has been sent."
                  : "We sent a verification link to your email address."}
              </p>
              {resendMutation.isError && (
                <p className="mt-4 text-sm text-danger" role="alert">
                  We could not send a new link. Try again.
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Button onClick={() => resendMutation.mutate()} loading={resendMutation.isPending}>
                  Resend verification
                </Button>
                <ButtonLink href="/sign-in" variant="outline">
                  Back to sign in
                </ButtonLink>
              </div>
            </>
          )}
          <p className="mt-5 text-sm text-muted">Demo mode: no email is sent.</p>
        </Card>
      </div>
    </PublicShell>
  );
}

export default function VerifyEmail() {
  return (
    <Suspense
      fallback={
        <PublicShell>
          <div className="mx-auto grid min-h-[70vh] max-w-lg place-items-center px-4 py-10">
            <p className="text-secondary">Loading verification...</p>
          </div>
        </PublicShell>
      }
    >
      <VerifyEmailView />
    </Suspense>
  );
}
