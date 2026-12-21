"use client";

import {
  Avatar,
  StatusBadge,
  Table,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import type { Applicant } from "@/types";

import { getInitials, getRoomNeedLabel } from "./applicant-labels";

type ApplicantTableProps = {
  /** Shows only the applicants in the active stage tab. */
  applicants: Applicant[];
  /** Highlights the applicant whose panel is open. */
  selectedId: string | null;
  /** Adds the job title under the applicant name on the all-jobs board. */
  showJob?: boolean;
  /** Opens the side panel for one applicant. */
  onSelect: (id: string) => void;
};

/** Renders applicants as a table on wider screens and stacked blocks on phones. */
export function ApplicantTable({
  applicants,
  selectedId,
  showJob = false,
  onSelect,
}: ApplicantTableProps) {
  return (
    <>
      <div className="hidden sm:block">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Applicant</TableHeaderCell>
              <TableHeaderCell>Location</TableHeaderCell>
              <TableHeaderCell>Accommodation</TableHeaderCell>
              <TableHeaderCell>Applied</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
            </TableRow>
          </TableHead>
          <tbody>
            {applicants.map((applicant) => (
              <TableRow
                key={applicant.application.id}
                className={
                  applicant.application.id === selectedId
                    ? "bg-surface shadow-[inset_3px_0_0_var(--color-accent)]"
                    : undefined
                }
              >
                <TableCell>
                  <ApplicantName applicant={applicant} showJob={showJob} onSelect={onSelect} />
                </TableCell>
                <TableCell>{applicant.seeker.location}</TableCell>
                <TableCell>{getRoomNeedLabel(applicant.seeker)}</TableCell>
                <TableCell>{formatDate(applicant.application.appliedAt)}</TableCell>
                <TableCell>
                  <StatusBadge status={applicant.application.status} />
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </div>
      <div className="grid gap-4 sm:hidden">
        {applicants.map((applicant) => (
          <ApplicantBlock
            key={applicant.application.id}
            applicant={applicant}
            showJob={showJob}
            onSelect={onSelect}
          />
        ))}
      </div>
    </>
  );
}

type ApplicantNameProps = {
  /** Supplies the name, avatar initials, and optional job title. */
  applicant: Applicant;
  /** Adds the job title under the name on the all-jobs board. */
  showJob: boolean;
  /** Opens the side panel for this applicant. */
  onSelect: (id: string) => void;
};

/** Gives the applicant name a real button target for opening the panel. */
function ApplicantName({ applicant, showJob, onSelect }: ApplicantNameProps) {
  const job = applicant.application.vacancy;
  return (
    <button
      type="button"
      className="flex min-h-11 items-center gap-3 text-left"
      onClick={() => onSelect(applicant.application.id)}
    >
      <Avatar initials={getInitials(applicant.seeker.fullName)} size={32} />
      <span>
        <span className="block font-semibold">{applicant.seeker.fullName}</span>
        {showJob && job && <span className="block text-[13px] text-secondary">{job.title}</span>}
      </span>
    </button>
  );
}

type ApplicantBlockProps = {
  /** Supplies every value shown on the phone block. */
  applicant: Applicant;
  /** Adds the job title under the name on the all-jobs board. */
  showJob: boolean;
  /** Opens the side panel for this applicant. */
  onSelect: (id: string) => void;
};

/** Stacks the same applicant facts into one tappable phone block. */
function ApplicantBlock({ applicant, showJob, onSelect }: ApplicantBlockProps) {
  const job = applicant.application.vacancy;
  return (
    <button
      type="button"
      className={cn(
        "grid min-h-11 gap-2 rounded-[20px] border border-border/70 bg-white p-4 text-left shadow-card",
        "hover:bg-surface-sunken",
      )}
      onClick={() => onSelect(applicant.application.id)}
    >
      <span className="flex items-center gap-3">
        <Avatar initials={getInitials(applicant.seeker.fullName)} size={32} />
        <span className="font-semibold">{applicant.seeker.fullName}</span>
      </span>
      {showJob && job && <span className="text-[13px] text-secondary">{job.title}</span>}
      <span className="text-sm">{applicant.seeker.location}</span>
      <span className="text-sm">{getRoomNeedLabel(applicant.seeker)}</span>
      <span className="text-[13px] text-secondary">
        Applied {formatDate(applicant.application.appliedAt)}
      </span>
      <span className="justify-self-start">
        <StatusBadge status={applicant.application.status} />
      </span>
    </button>
  );
}
