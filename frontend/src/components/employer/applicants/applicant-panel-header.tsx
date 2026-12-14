"use client";

import { Avatar } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Applicant } from "@/types";

import { getInitials } from "./applicant-labels";

type ApplicantPanelHeaderProps = {
  /** Supplies the name, location, application date, and job title. */
  applicant: Applicant;
};

/** Introduces the applicant with a dark header, avatar, and application context. */
export function ApplicantPanelHeader({ applicant }: ApplicantPanelHeaderProps) {
  const { application, seeker } = applicant;
  const jobTitle = application.vacancy?.title;

  return (
    <header>
      <div className="relative h-[150px] bg-card">
        <div className="absolute -bottom-9 left-[22px] rounded-full ring-[5px] ring-white">
          <Avatar initials={getInitials(seeker.fullName)} alt={seeker.fullName} size={72} />
        </div>
      </div>
      <div className="px-6 pt-[52px]">
        <h2 className="font-display text-[32px] uppercase leading-none">{seeker.fullName}</h2>
        <p className="mt-2 text-[13px] text-secondary">
          {seeker.location} · Applied {formatDate(application.appliedAt)}
          {jobTitle ? ` for ${jobTitle}` : ""}
        </p>
      </div>
    </header>
  );
}
