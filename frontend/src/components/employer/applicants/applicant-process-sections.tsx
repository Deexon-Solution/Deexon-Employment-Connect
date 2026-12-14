import { formatDate } from "@/lib/format";
import type { Application } from "@/types";

import { INTERVIEW_MODE_LABELS } from "./applicant-labels";
import { ApplicantPanelSection } from "./applicant-panel-section";

type ApplicantProcessSectionsProps = {
  /** Supplies the interview, offer, and placement details when they exist. */
  application: Application;
};

/** Adds the interview, offer, and placement facts after the profile sections. */
export function ApplicantProcessSections({ application }: ApplicantProcessSectionsProps) {
  const { interview, offer, placement } = application;
  if (!interview && !offer && !placement) {
    return null;
  }

  return (
    <div className="grid gap-5">
      {interview && (
        <ApplicantPanelSection title="INTERVIEW">
          <p className="text-sm font-semibold">
            <time dateTime={`${interview.date}T${interview.time}`}>
              {formatDate(interview.date)} · {interview.time}
            </time>
            {" · "}
            {INTERVIEW_MODE_LABELS[interview.mode]}
          </p>
          {interview.notes && <p className="text-sm text-secondary">{interview.notes}</p>}
        </ApplicantPanelSection>
      )}

      {offer && (
        <ApplicantPanelSection title="OFFER">
          <dl className="grid gap-2 text-sm">
            <DetailRow label="Role" value={offer.role} />
            <DetailRow label="Terms" value={offer.salaryTerms} />
            <DetailRow label="Start date" value={formatDate(offer.startDate)} />
            <DetailRow label="Accommodation" value={offer.accommodationTerms} />
          </dl>
        </ApplicantPanelSection>
      )}

      {placement && (
        <ApplicantPanelSection title="PLACEMENT">
          <p className="text-sm">
            {placement.confirmed
              ? "Both sides confirmed the placement."
              : "Waiting for both sides to confirm the placement."}
          </p>
          {placement.confirmedAt && (
            <p className="text-sm text-secondary">Confirmed {formatDate(placement.confirmedAt)}</p>
          )}
        </ApplicantPanelSection>
      )}
    </div>
  );
}

/** Shows one offer term on its own line. */
function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-[11px] font-bold tracking-[.12em] text-secondary">{label}</dt>
      <dd className="m-0 break-words">{value}</dd>
    </div>
  );
}
