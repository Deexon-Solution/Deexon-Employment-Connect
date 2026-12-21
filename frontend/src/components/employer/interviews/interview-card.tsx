"use client";

import Link from "next/link";

import { Avatar, Card, StatusBadge } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import type { EmployerInterview } from "@/types";

import { getInitials, INTERVIEW_MODE_LABELS } from "../applicants/applicant-labels";
import { getApplicantPanelHref } from "../applicants/applicant-links";
import { getInterviewStatus } from "./interview-time";

type InterviewCardProps = {
  /** Supplies the applicant, job, and interview details for one card. */
  interview: EmployerInterview;
};

/** Shows one interview with its applicant, time, mode, and notes. */
export function InterviewCard({ interview }: InterviewCardProps) {
  const application = interview.application;
  const details = application.interview;
  const job = application.vacancy;
  const jobLine = job ? [job.title, job.location].filter(Boolean).join(" · ") : "Job unavailable";

  return (
    <Card className="border-t-[3px] border-t-ink bg-surface">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar initials={getInitials(interview.seeker.fullName)} size={32} />
          <div className="min-w-0">
            <p className="font-semibold">{interview.seeker.fullName}</p>
            <p className="text-[13px] text-secondary">{jobLine}</p>
          </div>
        </div>
        <StatusBadge status={getInterviewStatus(application)} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-[11px] font-bold tracking-[.12em] text-secondary">WHEN</dt>
          <dd className="m-0 mt-0.5 font-semibold">
            <time dateTime={`${details.date}T${details.time}`}>
              {formatDate(details.date)} · {details.time}
            </time>
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold tracking-[.12em] text-secondary">HOW</dt>
          <dd className="m-0 mt-0.5">{INTERVIEW_MODE_LABELS[details.mode]}</dd>
        </div>
      </dl>
      {details.notes && <p className="mt-3 text-sm text-secondary">{details.notes}</p>}
      <Link
        href={getApplicantPanelHref(application.id, application.vacancyId)}
        prefetch={false}
        className={cn(
          "mt-4 inline-flex min-h-11 items-center label-caps text-[11px]",
          "font-bold underline",
        )}
      >
        OPEN APPLICANT →
      </Link>
    </Card>
  );
}
