"use client";

import { useState } from "react";
import Link from "next/link";

import { Avatar, Button, Card, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { EmployerPlacement, PlacementConfirmations } from "@/types";

import { getInitials } from "../applicants/applicant-labels";
import { getApplicantPanelHref } from "../applicants/applicant-links";
import { EMPLOYER_ROUTES } from "../employer-routes";
import { PlacementConfirmDialog } from "./placement-confirm-dialog";

/** Describes who still needs to confirm a placement. */
function getConfirmationNote(confirmations: PlacementConfirmations, confirmedAt?: string) {
  if (confirmations.employer && confirmations.seeker) {
    return confirmedAt
      ? `Both sides confirmed on ${formatDate(confirmedAt)}.`
      : "Both sides confirmed this placement.";
  }
  if (confirmations.employer) {
    return "You confirmed. Waiting for the applicant to confirm.";
  }
  if (confirmations.seeker) {
    return "The applicant confirmed. Confirm that they started.";
  }
  return "Waiting for both sides to confirm.";
}

type PlacementCardProps = {
  /** Supplies the applicant, job, terms and confirmations for one placement. */
  placement: EmployerPlacement;
  /** Reports a confirmed placement so the page can keep the success message visible. */
  onConfirmed: () => void;
};

/** Shows one placement, who has confirmed, and the next employer step. */
export function PlacementCard({ placement, onConfirmed }: PlacementCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { application, confirmations, seeker } = placement;
  const job = application.vacancy;
  const isConfirmed = confirmations.employer && confirmations.seeker;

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

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {application.offer && (
          <div>
            <dt className="text-[11px] font-bold tracking-[.12em] text-secondary">START DATE</dt>
            <dd className="m-0 mt-0.5 font-semibold">{formatDate(application.offer.startDate)}</dd>
          </div>
        )}
        <div>
          <dt className="text-[11px] font-bold tracking-[.12em] text-secondary">CONFIRMATIONS</dt>
          <dd className="m-0 mt-0.5">
            You: {confirmations.employer ? "confirmed" : "waiting"} · Applicant:{" "}
            {confirmations.seeker ? "confirmed" : "waiting"}
          </dd>
        </div>
      </dl>

      <p className="text-sm text-secondary">
        {getConfirmationNote(confirmations, application.placement.confirmedAt)}
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <Link
          href={getApplicantPanelHref(application.id, application.vacancyId)}
          prefetch={false}
          className="inline-flex min-h-11 items-center label-caps text-[11px] font-bold underline"
        >
          OPEN APPLICANT →
        </Link>
        {isConfirmed ? (
          <Link
            href={EMPLOYER_ROUTES.reviews}
            prefetch={false}
            className="inline-flex min-h-11 items-center label-caps text-[11px] font-bold underline"
          >
            REVIEW THE WORKER →
          </Link>
        ) : (
          !confirmations.employer && (
            <Button type="button" onClick={() => setConfirmOpen(true)}>
              CONFIRM PLACEMENT
            </Button>
          )
        )}
      </div>

      <PlacementConfirmDialog
        open={confirmOpen}
        applicationId={application.id}
        applicantName={seeker.fullName}
        onClose={() => setConfirmOpen(false)}
        onSuccess={() => {
          setConfirmOpen(false);
          onConfirmed();
        }}
      />
    </Card>
  );
}
