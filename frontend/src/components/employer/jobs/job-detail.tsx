"use client";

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

import { JobDetailActions } from "./job-detail-actions";
import { JobDetailSections } from "./job-detail-sections";
import { JobStageCounts } from "./job-stage-counts";
import { getVacancyTitle } from "./job-tabs";
import { useSubmittedToast } from "./use-submitted-toast";

type JobDetailProps = {
  /** Identifies the owned job opened on this page. */
  vacancyId: string;
};

/** Shows one job with its facts, stage counts, and allowed actions. */
export function JobDetail({ vacancyId }: JobDetailProps) {
  const { user } = useAuth();
  const { data: profile } = useEmployerProfile(user?.id);
  const { submittedMessage, dismissSubmittedMessage } = useSubmittedToast();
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
      <JobStageCounts vacancy={vacancy} />
      <JobDetailActions
        vacancy={vacancy}
        userId={user.id}
        isVerified={profile?.verificationStatus === "VERIFIED"}
      />
      <Toast message={submittedMessage ?? undefined} onDismiss={dismissSubmittedMessage} />
    </div>
  );
}
