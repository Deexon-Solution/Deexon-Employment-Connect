"use client";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { VerificationBanner } from "@/components/employer/verification-banner";
import { ButtonLink, EmptyState, ErrorState } from "@/components/ui";
import { useAuth } from "@/services/auth";

import { CompanyDetails } from "./company-details";
import { CompanyDocuments } from "./company-documents";
import { CompanyIdentity } from "./company-identity";

/** Shows the public company profile and its verification files. */
export function EmployerCompany() {
  const { user } = useAuth();
  const query = useEmployerProfile(user?.id);

  if (!user || query.isPending) {
    return <EmployerLoading label="Loading your company profile" />;
  }
  if (query.isError) {
    return (
      <ErrorState
        message="We couldn't load your company profile."
        onRetry={() => void query.refetch()}
      />
    );
  }
  if (!query.data) {
    return (
      <div className="grid gap-7">
        <EmployerPageHeader eyebrow="YOUR BUSINESS" title="COMPANY" />
        <EmptyState
          title="NO BUSINESS PROFILE YET"
          message="Set up your business details before your company page can appear."
          action={<ButtonLink href={EMPLOYER_ROUTES.setup}>SET UP YOUR BUSINESS</ButtonLink>}
        />
      </div>
    );
  }

  const profile = query.data;

  return (
    <div className="grid gap-7">
      <EmployerPageHeader eyebrow="YOUR BUSINESS" title="COMPANY" />
      <VerificationBanner
        status={profile.verificationStatus}
        note={profile.verificationNote}
        userId={user.id}
      />
      <CompanyIdentity profile={profile} />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <CompanyDetails profile={profile} />
        <CompanyDocuments profile={profile} />
      </div>
    </div>
  );
}
