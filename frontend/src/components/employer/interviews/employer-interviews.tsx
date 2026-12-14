"use client";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ButtonLink, EmptyState, ErrorState, Tabs } from "@/components/ui";

import { InterviewList } from "./interview-list";
import { useEmployerInterviews } from "./use-employer-interviews";

const TABS_ID = "interview-period";

/** Shows the employer's upcoming and past interviews with links to applicants. */
export function EmployerInterviews() {
  const interviews = useEmployerInterviews();
  const isUpcoming = interviews.activeTab === "UPCOMING";

  if (!interviews.user || interviews.query.isPending) {
    return <EmployerLoading label="Loading interviews" />;
  }
  if (interviews.query.isError) {
    return (
      <ErrorState
        message="We couldn't load your interviews."
        onRetry={() => void interviews.query.refetch()}
      />
    );
  }

  return (
    <div className="grid gap-7">
      <EmployerPageHeader eyebrow="YOUR PIPELINE" title="INTERVIEWS" />
      <Tabs
        id={TABS_ID}
        label="Interview period"
        tabs={[
          { id: "UPCOMING", label: `UPCOMING (${interviews.counts.UPCOMING})` },
          { id: "PAST", label: `PAST (${interviews.counts.PAST})` },
        ]}
        active={interviews.activeTab}
        onChange={interviews.onTabChange}
      />
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${interviews.activeTab}`}
        aria-labelledby={`${TABS_ID}-tab-${interviews.activeTab}`}
        className="grid gap-4"
      >
        {interviews.visibleInterviews.length > 0 ? (
          <InterviewList interviews={interviews.visibleInterviews} />
        ) : (
          <EmptyState
            title={isUpcoming ? "NO UPCOMING INTERVIEWS" : "NO PAST INTERVIEWS"}
            message={
              isUpcoming
                ? "Schedule an interview from an applicant's panel."
                : "Completed interviews will appear here."
            }
            action={
              isUpcoming ? (
                <ButtonLink href={EMPLOYER_ROUTES.applicants}>VIEW APPLICANTS</ButtonLink>
              ) : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
