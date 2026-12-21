"use client";

import { Suspense } from "react";

import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { VerificationBanner } from "@/components/employer/verification-banner";
import { ButtonLink, EmptyState, ErrorState, Skeleton, Tabs, Toast } from "@/components/ui";

import { JobCloseDialog } from "./job-close-dialog";
import { JOB_TABS } from "./job-tabs";
import { getEmptyMessage } from "./my-jobs-empty";
import { JobVacancyTable } from "./my-jobs-table";
import { useMyJobsList } from "./use-my-jobs-list";

const TABS_ID = "job-status";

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
  const jobs = useMyJobsList();
  const emptyMessage = getEmptyMessage(jobs.activeTab);
  const tabs = JOB_TABS.map((tab) => ({
    id: tab.id,
    label: `${tab.label} (${jobs.counts[tab.id]})`,
  }));

  return (
    <div className="grid gap-7">
      <EmployerPageHeader
        eyebrow="YOUR LISTINGS"
        title="Jobs"
        actions={
          <ButtonLink href={EMPLOYER_ROUTES.newJob} prefetch={false}>
            POST A JOB
          </ButtonLink>
        }
      />
      {jobs.profile && (
        <VerificationBanner
          userId={jobs.userId}
          status={jobs.profile.verificationStatus}
          note={jobs.profile.verificationNote}
        />
      )}
      <Tabs
        id={TABS_ID}
        label="Job status"
        tabs={tabs}
        active={jobs.activeTab}
        onChange={jobs.onTabChange}
      />
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${jobs.activeTab}`}
        aria-labelledby={`${TABS_ID}-tab-${jobs.activeTab}`}
        className="grid gap-4"
      >
        {jobs.isPending ? (
          <JobListSkeleton />
        ) : jobs.isError ? (
          <ErrorState message="We couldn't load your jobs." onRetry={() => void jobs.refetch()} />
        ) : jobs.visibleVacancies.length === 0 ? (
          <EmptyState
            title={emptyMessage.title}
            message={emptyMessage.message}
            action={
              jobs.activeTab === "all" ? (
                <ButtonLink href={EMPLOYER_ROUTES.newJob} prefetch={false}>
                  POST A JOB
                </ButtonLink>
              ) : undefined
            }
          />
        ) : (
          <JobVacancyTable
            vacancies={jobs.visibleVacancies}
            onDuplicate={jobs.onDuplicate}
            onCloseRequest={jobs.onCloseRequest}
          />
        )}
      </div>
      <JobCloseDialog
        vacancy={jobs.vacancyToClose}
        userId={jobs.userId}
        onClose={jobs.onCloseDialog}
        onClosed={jobs.onClosed}
      />
      <Toast
        message={jobs.toast?.message}
        tone={jobs.toast?.tone ?? "status"}
        onDismiss={jobs.onDismissToast}
      />
    </div>
  );
}
