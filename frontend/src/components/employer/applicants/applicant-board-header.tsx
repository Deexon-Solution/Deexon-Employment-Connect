"use client";

import type { ReactNode } from "react";

import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { Breadcrumb } from "@/components/ui";

type ApplicantBoardHeaderProps = {
  /** Names the job and its location, or the all-jobs view. */
  eyebrow: string;
  /** Links back through the job when the board belongs to one job. */
  job?: { id: string; title: string };
  /** Shows the post-a-job action on the all-jobs board. */
  actions?: ReactNode;
};

/** Uses the employer page header and adds a job breadcrumb when needed. */
export function ApplicantBoardHeader({ eyebrow, job, actions }: ApplicantBoardHeaderProps) {
  return (
    <div className="grid gap-6">
      {job && (
        <Breadcrumb
          items={[
            { label: "Jobs", href: "/employer/jobs" },
            { label: job.title, href: `/employer/jobs/${encodeURIComponent(job.id)}` },
            { label: "Applicants" },
          ]}
        />
      )}
      <EmployerPageHeader eyebrow={eyebrow} title="Applicants" actions={actions} />
    </div>
  );
}
