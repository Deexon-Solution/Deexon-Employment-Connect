"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PublicShell } from "@/components/shells";
import { listVacancies } from "@/services/seeker";
import { useAuth } from "@/services/auth";
import { ActiveFilterChips, JobFilters, JobSearchForm } from "@/components/job-filters";
import { VacancyList } from "@/components/vacancies";
import { Button, ErrorState, Skeleton } from "@/components/ui";
import {
  emptyJobFilters,
  jobFiltersFromParams,
  jobFiltersToParams,
  jobFiltersToVacancyFilters,
  jobsHref,
  type JobFilterValues,
} from "@/lib/job-filters";

const PAGE_SIZE = 9;

function PublicVacancyList() {
  const params = useSearchParams();
  const paramsKey = params.toString();
  const router = useRouter();
  const { user } = useAuth();
  const values = useMemo(() => jobFiltersFromParams(new URLSearchParams(paramsKey)), [paramsKey]);
  const filters = useMemo(() => jobFiltersToVacancyFilters(values), [values]);
  const listKey = `${paramsKey}|${user?.id ?? ""}`;
  const [pagination, setPagination] = useState({ key: listKey, count: PAGE_SIZE });
  const [loadingMore, setLoadingMore] = useState(false);
  if (pagination.key !== listKey) setPagination({ key: listKey, count: PAGE_SIZE });

  const query = useQuery({
    queryKey: ["public-vacancies", filters, user?.id],
    queryFn: () => listVacancies(filters, user?.id),
  });

  function go(nextValues: JobFilterValues) {
    router.replace(jobsHref("/vacancies", jobFiltersToParams(nextValues)), { scroll: false });
  }

  function clearAll() {
    go(emptyJobFilters());
  }

  function loadMore() {
    setLoadingMore(true);
    setTimeout(() => {
      setPagination((current) => (current.key === listKey ? { ...current, count: current.count + PAGE_SIZE } : current));
      setLoadingMore(false);
    }, 350);
  }

  const items = query.data ?? [];
  const visibleCount = pagination.key === listKey ? pagination.count : PAGE_SIZE;
  const visible = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Find jobs</p>
      <h1 className="mt-3 text-4xl">Vacancies across Nigeria</h1>
      <div className="mt-6">
        <JobSearchForm initialValue={values.search} onSearch={(search) => go({ ...values, search })} />
      </div>
      <ActiveFilterChips values={values} onChange={(next) => go(next)} onClearAll={clearAll} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <JobFilters values={values} onChange={(next) => go(next)} onClearAll={clearAll} />
        <div>
          {query.isLoading ? (
            <div className="grid gap-5 md:grid-cols-2">
              <Skeleton className="h-72" />
              <Skeleton className="h-72" />
              <Skeleton className="h-72" />
              <Skeleton className="h-72" />
            </div>
          ) : query.isError ? (
            <ErrorState onRetry={() => query.refetch()} />
          ) : (
            <>
              <p className="mb-4 text-sm text-muted">{items.length} result{items.length === 1 ? "" : "s"}</p>
              <VacancyList vacancies={visible} onClear={clearAll} />
              {hasMore && (
                <div className="mt-6 flex justify-center">
                  <Button variant="outline" loading={loadingMore} onClick={loadMore}>Load more</Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PublicVacancies() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12"><Skeleton className="h-96" /></div>}>
        <PublicVacancyList />
      </Suspense>
    </PublicShell>
  );
}
