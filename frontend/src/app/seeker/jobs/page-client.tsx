"use client";

import { Suspense, useId, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/services/auth";
import { FilterBar, JobPageSkeleton, JobSearchForm } from "@/components/job-filters";
import { JOB_PAGE_SIZE } from "@/lib/constants";
import { MatchVacancyNote, ShowAllVacanciesCheckbox } from "@/app/seeker/jobs/match-vacancy-banner";
import { useJobVacancies } from "@/app/seeker/jobs/use-job-vacancies";
import { JobsHeader, type JobTab } from "@/app/seeker/jobs/jobs-header";
import { JobsResults } from "@/app/seeker/jobs/jobs-results";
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

function JobList() {
  const params = useSearchParams();
  const paramsKey = params.toString();
  const router = useRouter();
  const { user } = useAuth();
  const tabsId = useId();
  const values = useMemo(() => jobFiltersFromParams(new URLSearchParams(paramsKey)), [paramsKey]);
  const filters = useMemo(() => jobFiltersToVacancyFilters(values), [values]);
  const tabParam = params.get("tab");
  const tab: JobTab = tabParam === "all" || tabParam === "saved" ? tabParam : "matches";
  const showAll = params.get("showAll") === "1";
  const listKey = `${tab}|${paramsKey}|${showAll}|${user?.id ?? ""}`;
  const [pagination, setPagination] = useState({ key: listKey, count: PAGE_SIZE });
  const [isPending, startTransition] = useTransition();
  if (pagination.key !== listKey) {
    setPagination({ key: listKey, count: PAGE_SIZE });
  }

  const query = useJobVacancies({ tab, filters, showAll, userId: user?.id });

  function go(
    nextValues: JobFilterValues,
    nextTab: JobTab = tab,
    nextShowAll = showAll,
    replace = true,
  ) {
    const href = jobsHref(
      "/seeker/jobs",
      jobFiltersToParams(nextValues, { tab: nextTab, showAll: nextShowAll }),
    );
    if (replace) {
      router.replace(href, { scroll: false });
    } else {
      router.push(href);
    }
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
  const reasons = query.data?.reasons ?? {};
  const activeFilters = activeFilterCount(values);
  const visibleCount = pagination.key === listKey ? pagination.count : PAGE_SIZE;
  const visible = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;

  return (
    <div className="flex flex-col gap-[22px]">
      <JobsHeader
        tabsId={tabsId}
        tab={tab}
        onTabChange={(id) => go(values, id as JobTab, showAll, false)}
      />
      {tab === "matches" && (
        <MatchVacancyNote
          showAll={showAll}
          needsAccommodation={Boolean(user?.seekerProfile?.needsAccommodation)}
        />
      )}
      <JobSearchForm
        initialValue={values.search}
        onSearch={(search) => go({ ...values, search })}
      />
      <FilterBar
        values={values}
        total={items.length}
        onChange={(next) => go(next)}
        onClearAll={clearAll}
      />
      {tab === "matches" && (
        <ShowAllVacanciesCheckbox showAll={showAll} onChange={(next) => go(values, tab, next)} />
      )}
      <div
        role="tabpanel"
        id={`${tabsId}-panel-${tab}`}
        aria-labelledby={`${tabsId}-tab-${tab}`}
        tabIndex={0}
      >
        <JobsResults
          tab={tab}
          items={items}
          visible={visible}
          reasons={reasons}
          activeFilters={activeFilters}
          hasMore={hasMore}
          isPending={isPending}
          isLoading={query.isLoading}
          isError={query.isError}
          onRetry={() => void query.refetch()}
          onClear={activeFilters ? clearAll : undefined}
          onLoadMore={loadMore}
        />
      </div>
    </div>
  );
}

export default function Jobs() {
  return (
    <Suspense fallback={<JobPageSkeleton withTabs withFilters />}>
      <JobList />
    </Suspense>
  );
}
