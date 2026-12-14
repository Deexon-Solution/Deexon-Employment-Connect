"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { useQuery } from "@tanstack/react-query";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ModerationBadge } from "@/components/employer/moderation-badge";
import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { VerificationBanner } from "@/components/employer/verification-banner";
import { Breadcrumb, ErrorState, Note, NotFoundState, Toast } from "@/components/ui";
import { getMyVacancy } from "@/services/employer/vacancies";
import { employerKeys } from "@/services/employer/query-keys";
import { useAuth } from "@/services/auth";
import type { PipelineStage } from "@/types";

import { JobDetailActions } from "./job-detail-actions";
import { JobDetailSections } from "./job-detail-sections";
import { getVacancyTitle } from "./job-tabs";

const STAGE_BLOCK_CLASS_NAME =
  "grid min-h-24 content-start border border-ink bg-white p-4 " + "hover:bg-surface-sunken";

const STAGE_BLOCKS: Array<{ stage: PipelineStage; label: string }> = [
  { stage: "NEW", label: "New" },
  { stage: "SHORTLISTED", label: "Shortlisted" },
  { stage: "INTERVIEW", label: "Interview" },
  { stage: "OFFER", label: "Offer" },
  { stage: "PLACED", label: "Placed" },
  { stage: "NOT_SELECTED", label: "Not selected" },
];

type JobDetailProps = {
  /** Identifies the owned job opened on this page. */
  vacancyId: string;
};

/** Shows one job with its facts, stage counts, and allowed actions. */
export function JobDetail({ vacancyId }: JobDetailProps) {
  const { user } = useAuth();
  const { data: profile } = useEmployerProfile(user?.id);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const didReadSubmittedRef = useRef(false);
  const keys = user ? employerKeys.forUser(user.id) : null;

  const {
    data: vacancy,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: keys ? keys.vacancy(vacancyId) : ["employer", "signed-out", "vacancy", vacancyId],
    queryFn: () => getMyVacancy(vacancyId),
    enabled: Boolean(user),
  });

  useEffect(() => {
    const parameters = new URLSearchParams(window.location.search);
    if (parameters.get("submitted") !== "1") {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      if (didReadSubmittedRef.current) {
        return;
      }
      didReadSubmittedRef.current = true;
      setSubmittedMessage("Submitted for review. We'll tell you when it's live.");
      window.history.replaceState({}, "", window.location.pathname);
    });
    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  if (!user || isPending) {
    return <EmployerLoading label="Loading this job" />;
  }
  if (isError && error instanceof Error && error.message === "Job not found.") {
    return (
      <NotFoundState
        title="JOB NOT FOUND"
        message="This job does not exist or is not yours."
        href={EMPLOYER_ROUTES.jobs}
        actionLabel="VIEW YOUR JOBS"
      />
    );
  }
  if (isError || !vacancy) {
    return <ErrorState message="We couldn't load this job." onRetry={() => void refetch()} />;
  }

  const title = getVacancyTitle(vacancy);
  const summaryParts = [vacancy.location, vacancy.jobType, vacancy.category].filter(Boolean);

  return (
    <div className="grid max-w-[860px] gap-8">
      <Breadcrumb items={[{ label: "Jobs", href: EMPLOYER_ROUTES.jobs }, { label: title }]} />
      <header className="grid gap-3">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <h1 className="font-display text-[44px] uppercase leading-[0.95] sm:text-[56px]">
            {title}
          </h1>
          <ModerationBadge status={vacancy.moderationStatus} />
        </div>
        {summaryParts.length > 0 && (
          <p className="text-sm text-secondary">{summaryParts.join(" · ")}</p>
        )}
      </header>
      {profile && (
        <VerificationBanner
          userId={user.id}
          status={profile.verificationStatus}
          note={profile.verificationNote}
        />
      )}
      {vacancy.moderationStatus === "CHANGES_REQUESTED" && vacancy.moderationNote && (
        <Note>
          <strong>Changes requested.</strong> {vacancy.moderationNote}
        </Note>
      )}
      <JobDetailSections vacancy={vacancy} />
      <section aria-label="Applicants by stage" className="grid gap-3">
        <h2 className="label-caps border-b-2 border-ink pb-2 text-[11px] font-bold">
          Applicants by stage
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STAGE_BLOCKS.map((block) => {
            const count = vacancy.applicantCounts[block.stage];
            const jobHref = `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`;
            const applicantsHref = `${jobHref}/applicants?stage=${block.stage}`;
            return (
              <Link
                key={block.stage}
                href={applicantsHref}
                prefetch={false}
                aria-label={`${count} applicants at the ${block.label} stage`}
                className={STAGE_BLOCK_CLASS_NAME}
              >
                <span className="font-display text-[34px] leading-none">{count}</span>
                <span className="label-caps mt-2 text-[11px] font-bold">{block.label}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <JobDetailActions
        vacancy={vacancy}
        userId={user.id}
        isVerified={profile?.verificationStatus === "VERIFIED"}
      />
      <Toast message={submittedMessage ?? undefined} onDismiss={() => setSubmittedMessage(null)} />
    </div>
  );
}
