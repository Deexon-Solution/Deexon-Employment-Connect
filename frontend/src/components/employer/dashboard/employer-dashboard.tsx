"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { VerificationBanner } from "@/components/employer/verification-banner";
import { ErrorState, VerifiedMark } from "@/components/ui";
import { useAuth } from "@/services/auth";

import { DashboardPanels } from "./dashboard-panels";

/** Loads the business before querying its hiring activity and sends new employers to setup. */
export function EmployerDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile, isPending, refetch } = useEmployerProfile(user?.id);
  const shouldSetUp = profile === null || profile?.verificationStatus === "NOT_SUBMITTED";

  useEffect(() => {
    if (shouldSetUp) {
      router.replace(EMPLOYER_ROUTES.setup);
    }
  }, [router, shouldSetUp]);

  if (!user || isPending || shouldSetUp) {
    return <EmployerLoading label="Loading your employer dashboard" />;
  }
  if (!profile) {
    return <ErrorState message="We couldn't load your business." onRetry={() => void refetch()} />;
  }

  const isVerified = profile.verificationStatus === "VERIFIED";

  return (
    <div className="grid gap-7">
      <EmployerPageHeader
        eyebrow={profile.businessName}
        title="Dashboard"
        actions={isVerified ? <VerifiedEmployer /> : undefined}
      />
      <VerificationBanner
        userId={user.id}
        status={profile.verificationStatus}
        note={profile.verificationNote}
      />
      <DashboardPanels key={user.id} userId={user.id} />
    </div>
  );
}

/** Pairs the verification symbol with a single spoken label. */
function VerifiedEmployer() {
  return (
    <span className="flex items-center gap-2 text-sm font-semibold">
      Verified employer
      <span aria-hidden="true">
        <VerifiedMark size={16} />
      </span>
    </span>
  );
}
