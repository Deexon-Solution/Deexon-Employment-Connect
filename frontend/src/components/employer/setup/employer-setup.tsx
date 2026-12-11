"use client";

import { useLayoutEffect, useState } from "react";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { ButtonLink, ErrorState } from "@/components/ui";
import { useAuth } from "@/services/auth";

import { BusinessSetupForm } from "./business-setup-form";
import { SetupConfirmation } from "./setup-confirmation";

/** Opens the editable setup steps only for businesses that can submit for review. */
export function EmployerSetup() {
  const { user } = useAuth();
  const query = useEmployerProfile(user?.id);
  const { data: profile, isPending, refetch } = query;
  const [formVisit, setFormVisit] = useState(0);

  useLayoutEffect(() => {
    return () => {
      // Next keeps hidden pages mounted, but resuming setup should use the saved draft.
      setFormVisit((previous) => previous + 1);
    };
  }, []);

  if (isPending || !user) {
    return <EmployerLoading label="Loading business setup" />;
  }
  if (profile === undefined) {
    return (
      <ErrorState message="We couldn't load your business setup." onRetry={() => void refetch()} />
    );
  }

  const status = profile?.verificationStatus;
  if (status === "PENDING") {
    return <SetupConfirmation />;
  }
  if (status === "VERIFIED" || status === "REJECTED") {
    return (
      <div className="grid justify-items-start gap-7">
        <EmployerPageHeader eyebrow="Get verified" title="Set up your business" />
        <p className="text-secondary">
          {status === "VERIFIED"
            ? "Your business is already verified."
            : "Your verification was rejected. See the dashboard for next steps."}
        </p>
        <ButtonLink href={EMPLOYER_ROUTES.dashboard}>Go to dashboard</ButtonLink>
      </div>
    );
  }

  return <BusinessSetupForm key={`${user.id}:${formVisit}`} user={user} profile={profile} />;
}
