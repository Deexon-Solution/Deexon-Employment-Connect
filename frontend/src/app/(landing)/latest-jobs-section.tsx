"use client";

import Link from "next/link";
import { useMemo } from "react";

import { ErrorState, SectionLabel } from "@/components/ui";
import { VacancyCard, VacancyCardSkeleton } from "@/components/vacancies";
import { useNow } from "@/hooks/use-now";
import { jobsHref } from "@/lib/job-filters";
import { closingLabel } from "@/lib/vacancy-labels";
import { useLandingVacancies } from "./use-landing-vacancies";

const gridStyle = {
  gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))",
};

function JobsGrid({
  vacancies,
}: {
  vacancies: NonNullable<ReturnType<typeof useLandingVacancies>["data"]>;
}) {
  return (
    <div className="grid gap-5" style={gridStyle}>
      {vacancies.map((vacancy) => {
        const params = new URLSearchParams({ job: vacancy.slug });
        return (
          <VacancyCard key={vacancy.id} vacancy={vacancy} href={jobsHref("/vacancies", params)} />
        );
      })}
    </div>
  );
}

function JobsLoading() {
  return (
    <div className="grid gap-5" style={gridStyle} role="status" aria-label="Loading latest jobs">
      <VacancyCardSkeleton />
      <VacancyCardSkeleton />
      <VacancyCardSkeleton />
    </div>
  );
}

export function LatestJobsSection() {
  const query = useLandingVacancies();
  const now = useNow();
  const latest = useMemo(() => {
    if (!now) {
      return [];
    }

    return (query.data ?? [])
      .filter(
        (vacancy) =>
          vacancy.status === "OPEN" &&
          closingLabel(vacancy.closingDate, vacancy.status, now).tone !== "closed",
      )
      .sort(
        (left, right) => new Date(right.postedDate).getTime() - new Date(left.postedDate).getTime(),
      )
      .slice(0, 3);
  }, [now, query.data]);

  if (query.isSuccess && latest.length === 0) {
    return null;
  }

  return (
    <section className="border-b border-border">
      <div className="container-page flex flex-col gap-7 py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel index="02 / 03" label="LATEST JOBS" />
          <Link
            href="/vacancies"
            className="flex min-h-11 items-center text-[12px] font-semibold tracking-[.12em]"
          >
            VIEW ALL JOBS →
          </Link>
        </div>
        {query.isLoading ? (
          <JobsLoading />
        ) : query.isError ? (
          <ErrorState onRetry={() => void query.refetch()} />
        ) : (
          <JobsGrid vacancies={latest} />
        )}
      </div>
    </section>
  );
}
