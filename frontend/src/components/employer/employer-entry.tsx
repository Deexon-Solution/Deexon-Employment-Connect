"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { ErrorState } from "@/components/ui";
import { useAuth } from "@/services/auth";

import { EmployerLoading } from "./employer-loading";
import { EMPLOYER_ROUTES } from "./employer-routes";
import { useEmployerProfile } from "./use-employer-profile";

/** Sends an employer to setup or the dashboard using the current profile, not the auth fixture. */
export function EmployerEntry() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile, isSuccess, isError, refetch } = useEmployerProfile(user?.id);

  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    const shouldSetUp = !profile || profile.verificationStatus === "NOT_SUBMITTED";
    router.replace(shouldSetUp ? EMPLOYER_ROUTES.setup : EMPLOYER_ROUTES.dashboard);
  }, [isSuccess, profile, router]);

  /** Retries profile discovery without dropping the authenticated session. */
  function handleRetry() {
    void refetch();
  }

  if (isError) {
    return <ErrorState message="We couldn't load your employer profile." onRetry={handleRetry} />;
  }

  return <EmployerLoading label="Opening your employer area" />;
}
