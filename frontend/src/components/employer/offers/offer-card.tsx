"use client";

import Link from "next/link";

import { Avatar, Card, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { ApplicationStatus, EmployerOffer } from "@/types";

import { getInitials } from "../applicants/applicant-labels";
import { getApplicantPanelHref } from "../applicants/applicant-links";
import { EMPLOYER_ROUTES } from "../employer-routes";

const ANSWER_NOTES: Partial<Record<ApplicationStatus, string>> = {
  OFFER: "Waiting for the applicant to answer.",
  PLACEMENT: "Accepted. Confirm the placement once the applicant starts.",
  OFFER_DECLINED: "The applicant declined this offer.",
};

type OfferCardProps = {
  /** Supplies the applicant, job and agreed terms for one sent offer. */
  offer: EmployerOffer;
};

/** Shows one sent offer with its answer and the agreed terms. */
export function OfferCard({ offer }: OfferCardProps) {
  const { application, seeker } = offer;
  const job = application.vacancy;
  const terms = application.offer;
  const isAccepted = application.status === "PLACEMENT";
  const answerNote = ANSWER_NOTES[application.status];

  return (
    <Card className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar initials={getInitials(seeker.fullName)} size={32} />
          <div className="min-w-0">
            <p className="font-semibold">{seeker.fullName}</p>
            <p className="text-[13px] text-secondary">
              {job ? [job.title, job.location].filter(Boolean).join(" · ") : "Job unavailable"}
            </p>
          </div>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <dl className="grid grid-cols-2 overflow-hidden rounded-[20px] border border-border/70 bg-white">
        <Term label="Role" value={terms.role} />
        <Term label="Salary terms" value={terms.salaryTerms} />
        <Term label="Start date" value={formatDate(terms.startDate)} />
        <Term label="Accommodation" value={terms.accommodationTerms} />
      </dl>

      {answerNote && <p className="text-sm text-secondary">{answerNote}</p>}

      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={getApplicantPanelHref(application.id, application.vacancyId)}
          prefetch={false}
          className="inline-flex min-h-11 items-center label-caps text-[11px] font-bold underline"
        >
          OPEN APPLICANT →
        </Link>
        {isAccepted && (
          <Link
            href={EMPLOYER_ROUTES.placements}
            prefetch={false}
            className="inline-flex min-h-11 items-center label-caps text-[11px] font-bold underline"
          >
            CONFIRM PLACEMENT →
          </Link>
        )}
      </div>
    </Card>
  );
}

type TermProps = {
  /** Names the agreed term. */
  label: string;
  /** Supplies the value, which may wrap onto several lines. */
  value: string;
};

/** Keeps each offer term in a bordered cell that matches the seeker offer card. */
function Term({ label, value }: TermProps) {
  return (
    <div className="min-w-0 border-b border-r border-border p-3">
      <dt className="text-[11px] font-bold tracking-[.12em] text-secondary">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold">{value}</dd>
    </div>
  );
}
