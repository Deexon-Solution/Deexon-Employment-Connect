"use client";

import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { VerificationBanner } from "@/components/employer/verification-banner";
import { ButtonLink, EmptyState, ErrorState, Skeleton, Tabs, Toast } from "@/components/ui";
import { duplicateVacancy, listMyVacancies } from "@/services/employer/vacancies";
import { employerKeys } from "@/services/employer/query-keys";
import { useAuth } from "@/services/auth";
import type { EmployerVacancy } from "@/types";

import { JobCloseDialog } from "./job-close-dialog";
import { countByJobTab, getJobTabStatus, getVacancyTitle, JOB_TABS, parseJobTab } from "./job-tabs";
import { JobVacancyTable } from "./my-jobs-table";

const EMPTY_MESSAGES: Record<string, { title: string; message: string }> = {
  all: { title: "No jobs yet", message: "Post your first job: it takes about five minutes." },
  draft: { title: "No drafts", message: "Drafts you save will appear here." },
  pending_review: {
    title: "Nothing in review",
    message: "Jobs you submit for review will appear here.",
  },
  changes_requested: {
    title: "No changes requested",
    message: "Jobs the admin sends back will appear here.",
  },
  live: { title: "No live jobs", message: "Approved jobs will appear here." },
  closed: { title: "No closed jobs", message: "Jobs you close will appear here." },
};

type JobsToast = {
  /** Shows the latest duplicate or close outcome. */
  message: string;
  /** Uses the error tone for a failed service call. */
  tone: "status" | "error";
};

/** Loads every owned job once so tab counts and filtering stay consistent. */
export function MyJobs() {
  return (
    <Suspense fallback={<JobListSkeleton />}>
      <MyJobsContent />
    </Suspense>
  );
}

/** Shows skeleton rows while the jobs list or its tab state loads. */
function JobListSkeleton() {
  return (
    <div role="status" className="grid gap-4" aria-busy="true">
      <span className="sr-only">Loading your jobs</span>
      <Skeleton className="h-16 w-56 max-w-full" />
      <Skeleton className="h-11 w-full max-w-md" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

/** Filters owned jobs by the URL tab and handles duplicate and close actions. */
function MyJobsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: profile } = useEmployerProfile(user?.id);
  const activeTab = parseJobTab(searchParams.get("status"));
  const [vacancyToClose, setVacancyToClose] = useState<EmployerVacancy | null>(null);
  const [jobsToast, setJobsToast] = useState<JobsToast | null>(null);
  const keys = user ? employerKeys.forUser(user.id) : null;

  const {
    data: vacancies,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: keys ? keys.vacancies() : ["employer", "signed-out", "vacancies"],
    queryFn: () => listMyVacancies(),
    enabled: Boolean(user),
  });

  const duplicateMutation = useMutation({
    mutationFn: (vacancy: EmployerVacancy) => duplicateVacancy(vacancy.id),
    onSuccess: async (copy) => {
      if (keys) {
        await queryClient.invalidateQueries({ queryKey: keys.vacancyLists });
      }
      setJobsToast({ message: `Draft copy created: ${getVacancyTitle(copy)}`, tone: "status" });
    },
    onError: (error) => {
      setJobsToast({
        message: error instanceof Error ? error.message : "Could not duplicate this job.",
        tone: "error",
      });
    },
  });

  const counts = useMemo(() => countByJobTab(vacancies ?? []), [vacancies]);
  const visibleVacancies = useMemo(() => {
    const status = getJobTabStatus(activeTab);
    return (vacancies ?? []).filter((vacancy) => !status || vacancy.moderationStatus === status);
  }, [activeTab, vacancies]);

  /** Keeps the selected status tab in the URL without scrolling the page. */
  function handleTabChange(tabId: string) {
    router.replace(`${pathname}?status=${tabId}`, { scroll: false });
  }

  const emptyMessage = EMPTY_MESSAGES[activeTab] ?? EMPTY_MESSAGES.all;

  return (
    <div className="grid gap-7">
      <EmployerPageHeader
        eyebrow="YOUR LISTINGS"
        title="JOBS"
        actions={
          <ButtonLink href={EMPLOYER_ROUTES.newJob} prefetch={false}>
            POST A JOB
          </ButtonLink>
        }
      />
      {profile && (
        <VerificationBanner
          userId={user?.id ?? ""}
          status={profile.verificationStatus}
          note={profile.verificationNote}
        />
      )}
      <Tabs
        label="Job status"
        tabs={JOB_TABS.map((tab) => ({ id: tab.id, label: `${tab.label} (${counts[tab.id]})` }))}
        active={activeTab}
        onChange={handleTabChange}
      />
      {isPending ? (
        <JobListSkeleton />
      ) : isError ? (
        <ErrorState message="We couldn't load your jobs." onRetry={() => void refetch()} />
      ) : visibleVacancies.length === 0 ? (
        <EmptyState
          title={emptyMessage.title}
          message={emptyMessage.message}
          action={
            activeTab === "all" ? (
              <ButtonLink href={EMPLOYER_ROUTES.newJob} prefetch={false}>
                POST A JOB
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <JobVacancyTable
          vacancies={visibleVacancies}
          onDuplicate={(vacancy) => duplicateMutation.mutate(vacancy)}
          onCloseRequest={setVacancyToClose}
        />
      )}
      <JobCloseDialog
        vacancy={vacancyToClose}
        userId={user?.id ?? ""}
        onClose={() => setVacancyToClose(null)}
        onClosed={() =>
          setJobsToast({ message: "Job closed. It no longer appears in search.", tone: "status" })
        }
      />
      <Toast
        message={jobsToast?.message}
        tone={jobsToast?.tone ?? "status"}
        onDismiss={() => setJobsToast(null)}
      />
    </div>
  );
}
