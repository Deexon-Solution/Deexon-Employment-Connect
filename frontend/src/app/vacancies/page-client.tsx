"use client";

import { Suspense, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { PublicShell } from "@/components/shells";
import { ErrorState, LoadMore, PageHeader } from "@/components/ui";
import { FilterBar, JobPageSkeleton, JobSearchForm } from "@/components/job-filters";
import { VacancyGridSkeleton } from "@/components/vacancies/vacancy-grid-skeleton";
import { VacancyList } from "@/components/vacancies";
import { useAuth } from "@/services/auth";
import { listVacancies } from "@/services/seeker";
import { JOB_PAGE_SIZE } from "@/lib/constants";
import {
  activeFilterCount,
  emptyJobFilters,
  jobFiltersFromParams,
  jobFiltersToParams,
  jobFiltersToVacancyFilters,
  jobsHref,
  type JobFilterValues,
} from "@/lib/job-filters";

const PAGE_SIZE = JOB_PAGE_SIZE;

function PublicVacancyList() {
  const params = useSearchParams();
  const paramsKey = params.toString();
  const router = useRouter();
  const { user } = useAuth();
  const values = useMemo(() => jobFiltersFromParams(new URLSearchParams(paramsKey)), [paramsKey]);
  const filters = useMemo(() => jobFiltersToVacancyFilters(values), [values]);
  const activeFilters = activeFilterCount(values);
  const listKey = `${paramsKey}|${user?.id ?? ""}`;
  const [pagination, setPagination] = useState({ key: listKey, count: PAGE_SIZE });
  const [isPending, startTransition] = useTransition();
  if (pagination.key !== listKey) {
    setPagination({ key: listKey, count: PAGE_SIZE });
  }

  const query = useQuery({
    queryKey: ["public-vacancies", filters, user?.id],
    queryFn: () => listVacancies(filters),
  });

  function go(nextValues: JobFilterValues) {
    router.replace(jobsHref("/vacancies", jobFiltersToParams(nextValues)), { scroll: false });
  }

  function clearAll() {
    go(emptyJobFilters());
  }

  function loadMore() {
    startTransition(() => {
      setPagination((current) =>
        current.key === listKey ? { ...current, count: current.count + PAGE_SIZE } : current,
      );
    });
  }

  const items = query.data?.items ?? [];
  const visibleCount = pagination.key === listKey ? pagination.count : PAGE_SIZE;
  const visible = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <div className="container-page flex flex-col gap-[22px] pt-[44px] pb-16 max-[639px]:pt-7">
      <PageHeader eyebrow="JOBS ACROSS NIGERIA" title="Find jobs" />
      <JobSearchForm
        initialValue={values.search}
        onSearch={(search) => go({ ...values, search })}
      />
      <FilterBar values={values} total={items.length} onChange={go} onClearAll={clearAll} />
      {query.isLoading ? (
        <VacancyGridSkeleton />
      ) : query.isError ? (
        <ErrorState onRetry={() => query.refetch()} />
      ) : (
        <>
          <VacancyList vacancies={visible} onClear={activeFilters ? clearAll : undefined} />
          <LoadMore
            hasMore={hasMore}
            loading={isPending}
            onClick={loadMore}
            label="Load more jobs"
            shown={visible.length}
            total={items.length}
          />
        </>
      )}
    </div>
  );
}

export default function PublicVacancies() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <JobPageSkeleton
            withFilters
            className="container-page pt-[44px] pb-16 max-[639px]:pt-7"
          />
        }
      >
        <PublicVacancyList />
      </Suspense>
    </PublicShell>
  );
}
