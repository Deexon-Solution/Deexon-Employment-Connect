"use client";

import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMatches, listSavedVacancies, listVacancies } from "@/services/seeker";
import { useAuth } from "@/services/auth";
import { ActiveFilterChips, JobFilters, JobSearchForm } from "@/components/job-filters";
import { VacancyList } from "@/components/vacancies";
import { Button, Checkbox, ErrorState, Skeleton, Tabs } from "@/components/ui";
import {
  activeFilterCount,
  emptyJobFilters,
  jobFiltersFromParams,
  jobFiltersToParams,
  jobFiltersToVacancyFilters,
  jobsHref,
  type JobFilterValues,
} from "@/lib/job-filters";

const PAGE_SIZE = 9;
type JobTab = "matches" | "all" | "saved";
const TABS = [
  { id: "matches", label: "Matches for you" },
  { id: "all", label: "All vacancies" },
  { id: "saved", label: "Saved" },
];

function JobList() {
  const params = useSearchParams();
  const paramsKey = params.toString();
  const router = useRouter();
  const { user } = useAuth();
  const values = useMemo(() => jobFiltersFromParams(new URLSearchParams(paramsKey)), [paramsKey]);
  const filters = useMemo(() => jobFiltersToVacancyFilters(values), [values]);
  const tabParam = params.get("tab");
  const tab: JobTab = tabParam === "all" || tabParam === "saved" ? tabParam : "matches";
  const showAll = params.get("showAll") === "1";
  const listKey = `${tab}|${paramsKey}|${showAll}|${user?.id ?? ""}`;
  const [pagination, setPagination] = useState({ key: listKey, count: PAGE_SIZE });
  const [loadingMore, setLoadingMore] = useState(false);
  if (pagination.key !== listKey) setPagination({ key: listKey, count: PAGE_SIZE });

  const query = useQuery({
    queryKey: ["seeker-jobs", tab, filters, showAll, user?.id],
    queryFn: async () => {
      if (tab === "saved") return { items: await listSavedVacancies(filters), reasons: {} as Record<string, string[]> };
      if (tab === "matches") {
        const result = await getMatches(showAll, user?.id, filters);
        return { items: result.map((item) => item.vacancy), reasons: Object.fromEntries(result.map((item) => [item.vacancy.id, item.reasons])) };
      }
      return { items: await listVacancies(filters, user?.id), reasons: {} as Record<string, string[]> };
    },
  });

  function go(nextValues: JobFilterValues, nextTab: JobTab = tab, nextShowAll = showAll, replace = true) {
    const href = jobsHref("/seeker/jobs", jobFiltersToParams(nextValues, { tab: nextTab, showAll: nextShowAll }));
    if (replace) router.replace(href, { scroll: false });
    else router.push(href);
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

  const items = query.data?.items ?? [];
  const reasons = query.data?.reasons ?? {};
  const activeFilters = activeFilterCount(values);
  const visibleCount = pagination.key === listKey ? pagination.count : PAGE_SIZE;
  const visible = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Find jobs</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl">Opportunities that fit</h1>
        <Tabs tabs={TABS} active={tab} onChange={(id) => go(values, id as JobTab, showAll, false)} />
      </div>
      <div className="mt-6">
        <JobSearchForm initialValue={values.search} onSearch={(search) => go({ ...values, search })} />
      </div>
      <ActiveFilterChips values={values} onChange={(next) => go(next)} onClearAll={clearAll} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <JobFilters values={values} onChange={(next) => go(next)} onClearAll={clearAll} />
        <div>
          {tab === "matches" && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
              <Checkbox label="Show all vacancies" checked={showAll} onChange={(event) => go(values, tab, event.target.checked)} />
              <p className="text-sm text-muted">
                {showAll
                  ? "Including vacancies without accommodation"
                  : user?.seekerProfile?.needsAccommodation
                    ? "Only vacancies with accommodation"
                    : "All open vacancies are included"}
              </p>
            </div>
          )}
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
              <VacancyList
                vacancies={visible}
                reasons={reasons}
                onClear={tab === "saved" ? (activeFilters ? clearAll : undefined) : clearAll}
                emptyTitle={
                  tab === "saved"
                    ? activeFilters
                      ? "No saved vacancies match your filters"
                      : "No saved vacancies yet"
                    : tab === "matches"
                      ? "No matches yet"
                      : "No vacancies match your filters"
                }
              />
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

export default function Jobs() {
  return <Suspense fallback={<Skeleton className="h-96" />}><JobList /></Suspense>;
}
