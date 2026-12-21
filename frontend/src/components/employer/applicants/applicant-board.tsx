"use client";

import { Suspense } from "react";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ButtonLink, EmptyState, ErrorState, NotFoundState, Tabs } from "@/components/ui";
import { isNotFoundError } from "@/lib/errors";

import { ApplicantBoardHeader } from "./applicant-board-header";
import { ApplicantPanel } from "./applicant-panel";
import { ApplicantTable } from "./applicant-table";
import { useApplicantBoard } from "./use-applicant-board";

const TABS_ID = "applicant-stage";

type ApplicantBoardProps = {
  /** Limits the board to one owned job; omit for every job. */
  vacancyId?: string;
};

/** Loads applicants for one job or every job with stage tabs and a side panel. */
export function ApplicantBoard({ vacancyId }: ApplicantBoardProps) {
  return (
    <Suspense fallback={<EmployerLoading label="Loading applicants" />}>
      <ApplicantBoardContent vacancyId={vacancyId} />
    </Suspense>
  );
}

/** Renders the board once the URL state and the applicant list are available. */
function ApplicantBoardContent({ vacancyId }: ApplicantBoardProps) {
  const board = useApplicantBoard(vacancyId);

  if (board.vacancyError) {
    return isNotFoundError(board.vacancyError) ? (
      <NotFoundState
        title="JOB NOT FOUND"
        message="This job does not exist or is not yours."
        href={EMPLOYER_ROUTES.jobs}
        actionLabel="VIEW YOUR JOBS"
      />
    ) : (
      <ErrorState
        message="We couldn't load this job."
        onRetry={() => void board.refetchVacancy()}
      />
    );
  }
  if (!board.user || board.isPending || board.isVacancyPending) {
    return <EmployerLoading label="Loading applicants" />;
  }
  if (board.isError) {
    return (
      <ErrorState
        message="We couldn't load these applicants."
        onRetry={() => void board.refetch()}
      />
    );
  }

  const vacancy = board.vacancy;
  const eyebrow = vacancy
    ? [vacancy.title, vacancy.location].filter(Boolean).join(" · ")
    : "ALL JOBS";
  const isEmpty = board.visibleApplicants.length === 0;
  let emptyMessage = "No applicants match this stage.";
  if (board.activeTab === "ALL") {
    emptyMessage = vacancy
      ? "No one has applied to this job yet."
      : "No one has applied to your jobs yet.";
  }

  return (
    <div className="grid gap-7">
      <ApplicantBoardHeader
        eyebrow={eyebrow}
        job={vacancy ? { id: vacancy.id, title: vacancy.title } : undefined}
      />
      <Tabs
        id={TABS_ID}
        label="Pipeline stages"
        tabs={board.tabs}
        active={board.activeTab}
        onChange={board.onTabChange}
      />
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${board.activeTab}`}
        aria-labelledby={`${TABS_ID}-tab-${board.activeTab}`}
        className="grid gap-4"
      >
        {isEmpty ? (
          <EmptyState
            title={board.activeTab === "ALL" ? "NO APPLICANTS YET" : "NO APPLICANTS HERE"}
            message={emptyMessage}
            action={
              board.activeTab === "ALL" ? (
                <ButtonLink href={EMPLOYER_ROUTES.jobs}>VIEW YOUR JOBS</ButtonLink>
              ) : undefined
            }
          />
        ) : (
          <ApplicantTable
            applicants={board.visibleApplicants}
            selectedId={board.selectedId}
            showJob={!vacancyId}
            onSelect={board.onSelect}
          />
        )}
      </div>
      {board.selectedId && (
        <ApplicantPanel applicationId={board.selectedId} onClose={board.onClosePanel} />
      )}
    </div>
  );
}
