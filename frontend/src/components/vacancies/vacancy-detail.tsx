"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

import { ApplyDialog } from "@/components/vacancies/apply-dialog";
import { ReportDialog } from "@/components/vacancies/report-dialog";
import { VacancySections } from "@/components/vacancies/vacancy-sections";
import { Avatar, Breadcrumb, Button, CoverPhoto, Note, Toast, VerifiedMark } from "@/components/ui";
import { coverPhotoFor } from "@/lib/city-photos";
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

export function VacancyDetail({ vacancy, reasons }: { vacancy: Vacancy; reasons?: string[] }) {
  const pathname = usePathname() ?? "/vacancies";
  const isSeekerRoute = pathname.startsWith("/seeker/");
  const detailHref = isSeekerRoute ? `/seeker/jobs/${vacancy.slug}` : `/vacancies/${vacancy.slug}`;
  const listHref = isSeekerRoute ? "/seeker/jobs" : "/vacancies";
  const employer = vacancy.employer ?? {
    id: vacancy.employerId,
    name: "",
    description: "",
    location: "",
    verificationStatus: "PENDING",
    averageRating: 0,
    reviewCount: 0,
  };
  const { user } = useAuth();
  const actions = useVacancyActions(vacancy, detailHref);
  const pay = parsePayTerms(vacancy.salaryTerms);
  const profileName = user?.seekerProfile?.fullName;
  const cvName =
    user?.seekerProfile?.documents.find((document) => document.type === "CV")?.name ??
    "No CV uploaded";
  const closing =
    actions.now === null
      ? `Closes ${formatDate(vacancy.closingDate)}`
      : closingLabel(vacancy.closingDate, vacancy.status, actions.now).text;

  const applyAction = actions.closed ? (
    <Button variant="pill" className="w-full" disabled>
      Closed
    </Button>
  ) : actions.applied ? (
    <Button variant="pill" className="w-full" disabled>
      Applied
    </Button>
  ) : (
    <Button
      variant="pill"
      className="w-full"
      disabled={actions.isCheckingApplication}
      onClick={actions.startApply}
    >
      Apply now
    </Button>
  );
  const saveAction = (
    <Button
      variant="pill-outline"
      className="w-full"
      aria-pressed={actions.isSaved}
      onClick={() => void actions.save()}
    >
      {actions.isSaved ? "Saved" : "Save"}
    </Button>
  );

  return (
    <>
      <div className="pb-24 min-[960px]:pb-0">
        <Breadcrumb items={[{ label: "Find jobs", href: listHref }, { label: vacancy.title }]} />
        <div className="mt-6 grid gap-8 min-[960px]:grid-cols-[minmax(0,720px)_340px] min-[960px]:justify-between min-[960px]:gap-12">
          <main className="min-w-0">
            <div className="relative">
              <CoverPhoto
                src={coverPhotoFor(employer)}
                alt={`${employer.location || "City"} view`}
                className="h-[150px] min-[640px]:h-[200px]"
              />
              <div className="absolute -bottom-9 left-[22px] rounded-full ring-[5px] ring-white min-[640px]:hidden">
                <Avatar initials={initials(employer.name)} alt={employer.name} size={72} />
              </div>
              <div className="absolute -bottom-12 left-[22px] hidden rounded-full ring-[5px] ring-white min-[640px]:block">
                <Avatar initials={initials(employer.name)} alt={employer.name} size={96} />
              </div>
            </div>
            <div className="flex flex-col gap-[18px] px-4 pb-5 pt-[46px] min-[640px]:px-6 min-[640px]:pt-[54px]">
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
              <h1 className="font-display text-[32px] leading-[1.02] min-[640px]:text-[40px]">
                {vacancy.title}
              </h1>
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
                showNote={false}
              />
              <div className="min-[960px]:hidden">
                <Note>
                  <strong>Never pay to apply.</strong> If anyone asks for money for this job,
                  training or the room, report the listing.
                </Note>
              </div>
            </div>
          </main>

          <aside className="hidden min-[960px]:block">
            <div className="sticky top-28 rounded-[20px] border border-border/70 bg-white p-[22px]">
              <div className="grid gap-3 text-[14px]">
                <p className="font-semibold">
                  {pay.amount} / {pay.period}
                </p>
                {pay.note && <p className="text-[14px] text-muted">· {pay.note}</p>}
                <p>{vacancy.jobType}</p>
                <p>{vacancy.location}</p>
                <p className="text-secondary">{closing}</p>
              </div>
              {vacancy.ownVacancy ? (
                <p className="mt-5 text-sm font-semibold">This is your listing</p>
              ) : (
                <div className="mt-5 grid gap-2.5">
                  {applyAction}
                  {saveAction}
                </div>
              )}
              <div className="mt-5">
                <Note>
                  <strong>Never pay to apply.</strong> If anyone asks for money for this job,
                  training or the room, report the listing.
                </Note>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white px-4 py-3 min-[960px]:hidden">
        {vacancy.ownVacancy ? (
          <p className="text-center text-sm font-semibold">This is your listing</p>
        ) : (
          <div className="flex gap-2.5">
            <Button
              variant="pill-outline"
              className="flex-1"
              aria-pressed={actions.isSaved}
              onClick={() => void actions.save()}
            >
              {actions.isSaved ? "Saved" : "Save"}
            </Button>
            <div className="flex-1">{applyAction}</div>
          </div>
        )}
      </div>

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
          actions.setSaveError("");
          actions.setToast("");
        }}
      />
    </>
  );
}
