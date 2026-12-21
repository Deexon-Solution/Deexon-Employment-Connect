"use client";

import Link from "next/link";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ModerationBadge } from "@/components/employer/moderation-badge";
import { Table, TableCell, TableHead, TableHeaderCell, TableRow } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { EmployerVacancy } from "@/types";

import { JobActionsMenu } from "./job-actions-menu";
import { getVacancyTitle, totalApplicants } from "./job-tabs";

type JobVacancyTableProps = {
  /** Shows only the jobs for the active status tab. */
  vacancies: EmployerVacancy[];
  /** Copies a job into a new draft through the parent mutation. */
  onDuplicate: (vacancy: EmployerVacancy) => void;
  /** Opens the close confirmation for a live job. */
  onCloseRequest: (vacancy: EmployerVacancy) => void;
};

/** Renders jobs as a table on wider screens and stacked blocks on phones. */
export function JobVacancyTable({ vacancies, onDuplicate, onCloseRequest }: JobVacancyTableProps) {
  return (
    <>
      <div className="hidden sm:block">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Job</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Applicants</TableHeaderCell>
              <TableHeaderCell>Closes</TableHeaderCell>
              <TableHeaderCell>Updated</TableHeaderCell>
              <TableHeaderCell>
                <span className="sr-only">Actions</span>
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <tbody>
            {vacancies.map((vacancy) => (
              <JobTableRow
                key={vacancy.id}
                vacancy={vacancy}
                onDuplicate={onDuplicate}
                onCloseRequest={onCloseRequest}
              />
            ))}
          </tbody>
        </Table>
      </div>
      <div className="grid gap-4 sm:hidden">
        {vacancies.map((vacancy) => (
          <JobMobileBlock
            key={vacancy.id}
            vacancy={vacancy}
            onDuplicate={onDuplicate}
            onCloseRequest={onCloseRequest}
          />
        ))}
      </div>
    </>
  );
}

type JobRowProps = {
  /** Supplies the title, status, dates, and applicant total for one row. */
  vacancy: EmployerVacancy;
  /** Copies the job into a new draft through the parent mutation. */
  onDuplicate: (vacancy: EmployerVacancy) => void;
  /** Opens the close confirmation for a live job. */
  onCloseRequest: (vacancy: EmployerVacancy) => void;
};

/** Links one job from a desktop table row with its moderation status. */
function JobTableRow({ vacancy, onDuplicate, onCloseRequest }: JobRowProps) {
  const title = getVacancyTitle(vacancy);
  const applicants = totalApplicants(vacancy);
  const detailHref = `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`;
  return (
    <TableRow>
      <TableCell>
        <Link href={detailHref} prefetch={false} className="font-semibold hover:underline">
          {title}
        </Link>
        {vacancy.location && <p className="mt-1 text-sm text-muted">{vacancy.location}</p>}
      </TableCell>
      <TableCell>
        <ModerationBadge status={vacancy.moderationStatus} />
      </TableCell>
      <TableCell>
        <Link
          href={`${detailHref}/applicants`}
          prefetch={false}
          aria-label={`${applicants} applicants for ${title}`}
          className="underline underline-offset-2 hover:no-underline"
        >
          {applicants}
        </Link>
      </TableCell>
      <TableCell>{formatDate(vacancy.closingDate)}</TableCell>
      <TableCell>{formatDate(vacancy.updatedAt)}</TableCell>
      <TableCell>
        <JobActionsMenu
          vacancy={vacancy}
          onDuplicate={onDuplicate}
          onCloseRequest={onCloseRequest}
        />
      </TableCell>
    </TableRow>
  );
}

/** Labels every value on a phone block and keeps actions at the top right. */
function JobMobileBlock({ vacancy, onDuplicate, onCloseRequest }: JobRowProps) {
  const title = getVacancyTitle(vacancy);
  const applicants = totalApplicants(vacancy);
  const detailHref = `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`;
  return (
    <article className="relative rounded-[20px] border border-border/70 bg-white p-4 pr-16">
      <div className="absolute right-3 top-3">
        <JobActionsMenu
          vacancy={vacancy}
          onDuplicate={onDuplicate}
          onCloseRequest={onCloseRequest}
        />
      </div>
      <h3 className="text-[20px] font-semibold leading-tight">
        <Link href={detailHref} prefetch={false} className="hover:underline">
          {title}
        </Link>
      </h3>
      {vacancy.location && <p className="mt-1 text-sm text-muted">{vacancy.location}</p>}
      <div className="mt-4 grid gap-2 text-sm">
        <div className="justify-self-start">
          <ModerationBadge status={vacancy.moderationStatus} />
        </div>
        <p>
          <Link
            href={`${detailHref}/applicants`}
            prefetch={false}
            className="underline underline-offset-2 hover:no-underline"
          >
            {applicants === 1 ? "1 applicant" : `${applicants} applicants`}
          </Link>
        </p>
        <p>Closes {formatDate(vacancy.closingDate)}</p>
        <p>Updated {formatDate(vacancy.updatedAt)}</p>
      </div>
    </article>
  );
}
