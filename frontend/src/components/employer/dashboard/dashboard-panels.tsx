"use client";

import { useQueries } from "@tanstack/react-query";

import { EmployerLoading } from "@/components/employer/employer-loading";
import { ErrorState } from "@/components/ui";
import { listApplicants } from "@/services/employer/applicants";
import { getEmployerDashboard } from "@/services/employer/dashboard";
import { employerKeys } from "@/services/employer/query-keys";
import { listMyVacancies } from "@/services/employer/vacancies";

import { countWeeklyApplicants } from "./dashboard-week";
import { DashboardAttention } from "./dashboard-attention";
import { DashboardNumbers } from "./dashboard-numbers";
import { DashboardWeekly } from "./dashboard-weekly";
import { RecentVacancies } from "./recent-vacancies";

type DashboardPanelsProps = {
  /** Scopes hiring activity to the currently signed-in employer. */
  userId: string;
};

/** Renders hiring activity from the same services and query keys as the full list screens. */
export function DashboardPanels({ userId }: DashboardPanelsProps) {
  const keys = employerKeys.forUser(userId);
  const queries = useQueries({
    queries: [
      { queryKey: keys.dashboard, queryFn: getEmployerDashboard },
      { queryKey: keys.vacancies(), queryFn: () => listMyVacancies() },
      {
        queryKey: keys.applicants(),
        queryFn: () => listApplicants(),
        select: countWeeklyApplicants,
      },
    ],
  });
  const [{ data: dashboard }, { data: vacancies }, { data: applicantsThisWeek }] = queries;

  /** Retries only the requests that did not supply any activity. */
  function handleRetry() {
    for (const query of queries) {
      if (query.isError) {
        void query.refetch();
      }
    }
  }

  if (!dashboard || !vacancies || applicantsThisWeek === undefined) {
    if (queries.some((query) => query.isError)) {
      return <ErrorState message="We couldn't load your hiring activity." onRetry={handleRetry} />;
    }
    return <EmployerLoading label="Loading hiring activity" />;
  }

  return (
    <>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <DashboardAttention attention={dashboard.attention} />
        <DashboardWeekly applicants={applicantsThisWeek} />
      </div>
      <DashboardNumbers counts={dashboard.counts} />
      <RecentVacancies vacancies={vacancies} />
    </>
  );
}
