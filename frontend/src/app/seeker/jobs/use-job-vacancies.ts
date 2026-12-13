"use client";

import { useInfiniteQuery } from "@tanstack/react-query";

import { getMatches, listSavedVacancies, listVacancies } from "@/services/seeker";
import type { JobTab } from "@/app/seeker/jobs/jobs-header";
import type { Page, Vacancy, VacancyFilters } from "@/types";
import type { VacancyMatch } from "@/services/seeker";

/**
 * Returns the seeker jobs list as infinite pages backed by the API's cursor.
 * Each page is fetched with the previous page's `nextCursor`. Filters are kept
 * in the query key so a filter change starts a fresh list.
 *
 * @param tab - "matches", "all" or "saved".
 * @param filters - vacancy filters derived from the URL.
 * @param showAll - whether to show all matches or only matched vacancies.
 * @param userId - the signed-in seeker's id.
 * @returns the flattened items, match reasons, cursor state and query controls.
 */
export function useJobVacancies({
  tab,
  filters,
  showAll,
  userId,
}: {
  tab: JobTab;
  filters: VacancyFilters;
  showAll: boolean;
  userId?: string;
}) {
  const query = useInfiniteQuery({
    queryKey: ["seeker-jobs", tab, filters, showAll, userId],
    queryFn: async ({ pageParam }: { pageParam: string | undefined }) => {
      const cursor = pageParam;
      if (tab === "saved") {
        return listSavedVacancies(filters, cursor);
      }
      if (tab === "matches") {
        return getMatches(showAll, filters, cursor);
      }
      return listVacancies(filters, cursor);
    },
    getNextPageParam: (lastPage: Page<Vacancy> | Page<VacancyMatch>) =>
      lastPage.pageInfo.nextCursor,
    initialPageParam: undefined,
  });

  const pages = query.data?.pages ?? [];
  const items = pages.flatMap((page) =>
    page.items.map((item) => ("vacancy" in item ? item.vacancy : item) as Vacancy),
  );
  const reasons: Record<string, string[]> = {};
  pages.forEach((page) => {
    page.items.forEach((item) => {
      if ("vacancy" in item) {
        reasons[item.vacancy.id] = item.reasons;
      }
    });
  });

  return {
    items,
    reasons,
    hasMore: query.hasNextPage,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
    fetchNextPage: query.fetchNextPage,
  };
}
