"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { EmptyState, ErrorState, SectionLabel } from "@/components/ui";
import { VacancyCard, VacancyCardSkeleton } from "@/components/vacancies";
import { useNow } from "@/hooks/use-now";
import { jobsHref } from "@/lib/job-filters";
import { closingLabel } from "@/lib/vacancy-labels";
import type { Vacancy } from "@/types";

import { useLandingVacancies } from "./use-landing-vacancies";

/** How many of the newest jobs the landing page shows. */
const LATEST_COUNT = 3;
const GRID_CLASS = "grid gap-5 sm:grid-cols-2 lg:grid-cols-3";

/** Picks the newest jobs that are still open, newest first. */
function pickLatest(vacancies: Vacancy[], now: Date): Vacancy[] {
  return vacancies
    .filter(
      (vacancy) =>
        vacancy.status === "OPEN" &&
        closingLabel(vacancy.closingDate, vacancy.status, now).tone !== "closed",
    )
    .sort((first, second) => Date.parse(second.postedDate) - Date.parse(first.postedDate))
    .slice(0, LATEST_COUNT);
}

/** Renders the jobs grid, its loading cards, an error with retry, or a clear empty message. */
function LatestJobs({
  query,
  latest,
}: {
  query: ReturnType<typeof useLandingVacancies>;
  latest: Vacancy[];
}) {
  if (query.isLoading) {
    return (
      <div className={GRID_CLASS} role="status" aria-label="Loading latest jobs">
        <VacancyCardSkeleton />
        <VacancyCardSkeleton />
        <VacancyCardSkeleton />
      </div>
    );
  }
  if (query.isError) {
    return <ErrorState onRetry={() => void query.refetch()} />;
  }
  if (latest.length === 0) {
    return (
      <EmptyState
        title="New jobs are on the way"
        message="Verified employers add jobs every week. Create a free profile to hear first."
      />
    );
  }
  return (
    <div className={GRID_CLASS}>
      {latest.map((vacancy) => (
        <VacancyCard
          key={vacancy.id}
          vacancy={vacancy}
          href={jobsHref("/vacancies", new URLSearchParams({ job: vacancy.slug }))}
        />
      ))}
    </div>
  );
}

/** The newest open jobs, with a link to all of them. */
export function LatestJobsSection() {
  const query = useLandingVacancies();
  const now = useNow();
  const latest = useMemo(
    () => (now ? pickLatest(query.data?.items ?? [], now) : []),
    [now, query.data],
  );

  return (
    <section>
      <div className="container-page flex flex-col gap-8 py-16 lg:py-20">
        <div data-reveal="" className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-4">
            <SectionLabel label="Latest jobs" />
            <h2 className="m-0">Fresh from verified employers.</h2>
          </div>
          <Link href="/vacancies" className="inline-flex min-h-11 items-center gap-1.5 label-caps">
            View all jobs
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <LatestJobs query={query} latest={latest} />
      </div>
    </section>
  );
}
