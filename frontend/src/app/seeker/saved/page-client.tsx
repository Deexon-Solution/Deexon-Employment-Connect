"use client";

import { useQuery } from "@tanstack/react-query";

import { VacancyGridSkeleton } from "@/components/vacancies/vacancy-grid-skeleton";
import { VacancyList } from "@/components/vacancies";
import { ButtonLink, ErrorState, PageHeader } from "@/components/ui";
import { listSavedVacancies } from "@/services/seeker";

export default function SavedVacancies() {
  const query = useQuery({
    queryKey: ["saved-vacancies"],
    queryFn: () => listSavedVacancies(),
  });

  return (
    <div className="flex flex-col gap-[22px]">
      <PageHeader eyebrow="YOUR LIST" title="SAVED JOBS" />
      {query.isLoading ? (
        <VacancyGridSkeleton />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : (
        <VacancyList
          vacancies={query.data?.items ?? []}
          emptyTitle="NO SAVED JOBS YET"
          emptyMessage="Tap Save on any job to keep it here."
          emptyAction={
            <ButtonLink href="/seeker/jobs" variant="outline">
              Find jobs
            </ButtonLink>
          }
        />
      )}
    </div>
  );
}
