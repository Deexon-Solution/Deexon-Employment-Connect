"use client";

import { Avatar, CoverPhoto, VerifiedMark } from "@/components/ui";
import { coverPhotoFor } from "@/lib/city-photos";
import { formatReviewCount } from "@/lib/format";
import type { EmployerProfile } from "@/types";

import { getInitials } from "../applicants/applicant-labels";

type CompanyIdentityProps = {
  /** Supplies the public-facing business facts. */
  profile: EmployerProfile;
};

/** Previews the business the way job seekers see it on its public page. */
export function CompanyIdentity({ profile }: CompanyIdentityProps) {
  return (
    <section aria-labelledby="company-identity">
      <h2 id="company-identity" className="label-caps mb-3 text-[11px] text-secondary">
        WHAT JOB SEEKERS SEE
      </h2>
      <div className="rounded-[28px] border border-border/70 bg-surface-raised p-2 shadow-card">
        <div className="relative">
          <CoverPhoto
            src={coverPhotoFor({ location: profile.city })}
            alt={`${profile.city || "City"} view`}
            className="h-[150px] rounded-[22px]"
          />
          <div className="absolute -bottom-9 left-[22px] rounded-full ring-[5px] ring-white">
            <Avatar
              initials={getInitials(profile.businessName)}
              alt={profile.businessName}
              size={72}
            />
          </div>
        </div>
        <div className="px-6 pt-[52px] pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-0 font-display text-[32px] leading-none">{profile.businessName}</h3>
            {profile.verificationStatus === "VERIFIED" && (
              <>
                <VerifiedMark size={20} />
                <span className="text-[13px] font-semibold">Verified employer</span>
              </>
            )}
          </div>
          <p className="mt-1 text-[13px] text-secondary">
            {[profile.industry, profile.city, profile.state].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.7]">{profile.description}</p>
          <p className="mt-4 text-[15px] font-semibold">
            {profile.reviewCount > 0 ? (
              <>
                {profile.averageRating.toFixed(1)} ★ from {formatReviewCount(profile.reviewCount)}
              </>
            ) : (
              "No reviews yet"
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
