"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

import { ApplyDialog } from "@/components/vacancies/apply-dialog";
import { ReportDialog } from "@/components/vacancies/report-dialog";
import { VacancySections } from "@/components/vacancies/vacancy-sections";
import { Avatar, Button, Toast, VerifiedMark } from "@/components/ui";
import { useDialog } from "@/hooks/use-dialog";
import { formatDate, formatReviewCount } from "@/lib/format";
import { parsePayTerms } from "@/lib/pay";
import { closingLabel } from "@/lib/vacancy-labels";
import { useAuth } from "@/services/auth";
import type { Vacancy } from "@/types";
import { useVacancyActions } from "@/components/vacancies/use-vacancy-actions";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const footerClassName = [
  "flex shrink-0 flex-wrap items-center gap-2.5 border-t border-surface-sunken",
  "px-6 pt-[14px] pb-[max(14px,env(safe-area-inset-bottom))]",
  "max-sm:px-4 max-sm:pt-3 max-sm:pb-[max(12px,env(safe-area-inset-bottom))]",
].join(" ");

export function JobDetailPanel({
  vacancy,
  reasons,
  onClose,
}: {
  vacancy: Vacancy;
  reasons?: string[];
  onClose: () => void;
}) {
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const pathname = usePathname() ?? "/vacancies";
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const employer = vacancy.employer ?? {
    id: vacancy.employerId,
    name: "",
    description: "",
    location: "",
    verificationStatus: "PENDING",
    averageRating: 0,
    reviewCount: 0,
  };
  const params = new URLSearchParams(searchParams.toString());
  params.set("job", vacancy.slug);
  const actions = useVacancyActions(vacancy, `${pathname}?${params.toString()}`);
  const dialogRef = useDialog({
    open: !actions.showApply && !actions.showReport,
    onClose,
    initialFocusRef: bodyRef,
  });
  const closing =
    actions.now === null
      ? `Closes ${formatDate(vacancy.closingDate)}`
      : closingLabel(vacancy.closingDate, vacancy.status, actions.now).text;
  const pay = parsePayTerms(vacancy.salaryTerms);
  const profileName = user?.seekerProfile?.fullName;
  const cvName =
    user?.seekerProfile?.documents.find((document) => document.type === "CV")?.name ??
    "No CV uploaded";
  const detailHref = pathname.startsWith("/seeker/")
    ? `/seeker/jobs/${vacancy.slug}`
    : `/vacancies/${vacancy.slug}`;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Close job details"
        className="fixed inset-0 z-40 cursor-default bg-scrim"
        onClick={onClose}
      />
      <aside
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`fixed inset-x-0 bottom-0 z-40 flex max-h-[90dvh] flex-col overflow-hidden rounded-t-panel bg-white shadow-panel outline-none sm:inset-y-5 sm:left-auto sm:right-5 sm:max-h-none sm:w-[min(500px,calc(100%-40px))] sm:rounded-panel motion-safe:transition-transform motion-safe:duration-200 ${entered ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-x-full"}`}
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-2 z-10 h-1 w-10 -translate-x-1/2 rounded-full bg-border sm:hidden"
        />
        <div ref={bodyRef} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
          <div className="relative h-[130px] bg-card sm:h-[170px]">
            <button
              type="button"
              aria-label="Close job details"
              className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-white text-ink"
              onClick={onClose}
            >
              <X size={20} aria-hidden="true" />
            </button>
            <div className="absolute -bottom-9 left-[22px] rounded-full ring-[5px] ring-white sm:hidden">
              <Avatar initials={initials(employer.name)} alt={employer.name} size={72} />
            </div>
            <div className="absolute -bottom-12 left-[22px] hidden rounded-full ring-[5px] ring-white sm:block">
              <Avatar initials={initials(employer.name)} alt={employer.name} size={96} />
            </div>
          </div>
          <div className="flex flex-col gap-[18px] px-6 pb-6 pt-[54px] max-sm:gap-4 max-sm:px-4 max-sm:pb-4 max-sm:pt-[46px]">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[17px] font-bold">
                <Link href={`/employers/${employer.id}`} className="underline underline-offset-2">
                  About {employer.name} →
                </Link>
                {employer.verificationStatus === "VERIFIED" && <VerifiedMark />}
              </div>
              <p className="mt-1 text-[13px] text-secondary">
                {employer.verificationStatus === "VERIFIED" && "Verified employer · "}
                {employer.location}
              </p>
              {employer.reviewCount > 0 && (
                <p className="mt-1 text-[13px] text-secondary">
                  {employer.averageRating.toFixed(1)} ★ from{" "}
                  {formatReviewCount(employer.reviewCount)}
                </p>
              )}
            </div>

            <h2
              id={titleId}
              className="font-display text-[40px] uppercase leading-[1.02] max-sm:text-[32px]"
            >
              {vacancy.title}
            </h2>
            <Link
              href={detailHref}
              className="label-caps self-start text-[12px] underline underline-offset-2"
            >
              Open full page →
            </Link>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[14px]">
              <span className="font-semibold">
                {pay.amount} / {pay.period}
              </span>
              {pay.note && <span className="text-[14px] text-muted">· {pay.note}</span>}
              <span className="font-semibold">{vacancy.jobType}</span>
              <span>{vacancy.location}</span>
              <span>Closes {formatDate(vacancy.closingDate)}</span>
            </div>
            <VacancySections
              vacancy={vacancy}
              reasons={reasons}
              onReport={() => actions.setShowReport(true)}
            />
          </div>
        </div>

        <footer className={footerClassName}>
          <div className="flex flex-wrap items-center justify-between gap-2.5 max-sm:w-full max-sm:flex-col max-sm:items-start max-sm:gap-2">
            <span className="text-[13px] text-secondary max-sm:w-full max-sm:mb-2">{closing}</span>
            {vacancy.ownVacancy ? (
              <span className="text-sm font-semibold">This is your listing</span>
            ) : (
              <div className="flex gap-2.5 max-sm:w-full">
                <Button
                  variant="pill-outline"
                  aria-pressed={actions.isSaved}
                  onClick={() => void actions.save()}
                  className="whitespace-nowrap max-sm:flex-1"
                >
                  {actions.isSaved ? "Saved" : "Save"}
                </Button>
                {actions.closed ? (
                  <Button variant="pill" disabled className="whitespace-nowrap max-sm:flex-1">
                    Closed
                  </Button>
                ) : actions.applied ? (
                  <Button variant="pill" disabled className="whitespace-nowrap max-sm:flex-1">
                    Applied
                  </Button>
                ) : (
                  <Button
                    variant="pill"
                    disabled={actions.isCheckingApplication}
                    className="whitespace-nowrap max-sm:flex-1"
                    onClick={actions.startApply}
                  >
                    Apply now
                  </Button>
                )}
              </div>
            )}
          </div>
        </footer>
      </aside>

      <ApplyDialog
        open={actions.showApply}
        vacancyTitle={vacancy.title}
        employerName={employer.name}
        profileName={profileName}
        cvName={cvName}
        message={actions.applyMessage}
        onClose={() => actions.setShowApply(false)}
        onSubmit={() => void actions.submitApplication()}
      />
      <ReportDialog
        open={actions.showReport}
        reason={actions.reportReason}
        details={actions.reportDetails}
        error={actions.reportError}
        onClose={() => actions.setShowReport(false)}
        onReasonChange={actions.setReportReason}
        onDetailsChange={actions.setReportDetails}
        onSubmit={() => void actions.submitReport()}
      />
      <Toast
        message={actions.saveError || actions.toast}
        tone={actions.saveError ? "error" : "status"}
        onDismiss={() => {
          if (actions.saveError) {
            actions.setSaveError("");
            return;
          }
          actions.setToast("");
        }}
      />
    </>
  );
}
