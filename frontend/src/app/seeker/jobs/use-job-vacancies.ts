"use client";

import { useQuery } from "@tanstack/react-query";

import { getMatches, listSavedVacancies, listVacancies } from "@/services/seeker";
import type { JobTab } from "@/app/seeker/jobs/jobs-header";
import type { VacancyFilters } from "@/types";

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
  return useQuery({
    queryKey: ["seeker-jobs", tab, filters, showAll, userId],
    queryFn: async () => {
      if (tab === "saved") {
        return {
          items: await listSavedVacancies(filters),
          reasons: {} as Record<string, string[]>,
        };
      }
      if (tab === "matches") {
        const result = await getMatches(showAll, filters);
        return {
          items: result.map((item) => item.vacancy),
          reasons: Object.fromEntries(result.map((item) => [item.vacancy.id, item.reasons])),
        };
      }
      return { items: await listVacancies(filters), reasons: {} as Record<string, string[]> };
    },
  });
}
