"use client";

import Link from "next/link";

import { ButtonLink, Card, StatusBadge } from "@/components/ui";
import type { EmployerProfile } from "@/types";

import { EMPLOYER_ROUTES } from "../employer-routes";

const LINK_CLASSES = "inline-flex min-h-11 items-center label-caps text-[11px] font-bold underline";

type CompanyDetailsProps = {
  /** Supplies the saved business and contact details. */
  profile: EmployerProfile;
};

/** Shows the saved business facts with links to edit them or open the public profile. */
export function CompanyDetails({ profile }: CompanyDetailsProps) {
  const canEdit =
    profile.verificationStatus === "NOT_SUBMITTED" ||
    profile.verificationStatus === "CHANGES_REQUESTED";
  const isPublic = profile.verificationStatus === "VERIFIED";

  return (
    <Card className="grid gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-[28px] uppercase leading-none">Business details</h2>
          <p className="mt-2 text-sm text-secondary">
            These details appear on your verification record.
          </p>
        </div>
        <StatusBadge status={profile.verificationStatus} />
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        <Detail label="Industry" value={profile.industry} />
        <Detail label="Registration number" value={profile.registrationNumber || "Not provided"} />
        <Detail label="Address" value={[profile.address, profile.city, profile.state].join(", ")} />
        <Detail label="Contact person" value={profile.contactName} />
        <Detail label="Phone" value={profile.contactPhone} />
        <Detail label="Email" value={profile.contactEmail} />
        <Detail label="Website" value={profile.website || "Not provided"} />
      </dl>

      {(canEdit || isPublic) && (
        <div className="flex flex-wrap items-center gap-4">
          {canEdit && (
            <ButtonLink href={EMPLOYER_ROUTES.setup} variant="outline">
              EDIT BUSINESS DETAILS
            </ButtonLink>
          )}
          {isPublic && (
            <Link href={`/employers/${encodeURIComponent(profile.id)}`} className={LINK_CLASSES}>
              VIEW PUBLIC PROFILE →
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}

type DetailProps = {
  /** Names the saved business fact. */
  label: string;
  /** Supplies the saved value or a plain not-provided note. */
  value: string;
};

/** Shows one business fact on its own line. */
function Detail({ label, value }: DetailProps) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-bold tracking-[.12em] text-secondary">
        {label.toUpperCase()}
      </dt>
      <dd className="mt-1 break-words text-sm">{value}</dd>
    </div>
  );
}
