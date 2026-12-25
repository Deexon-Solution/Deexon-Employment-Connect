"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getMatches,
  getUnreadCount,
  listApplications,
  listSavedVacancies,
} from "@/services/seeker";

export function useDashboardData(userId?: string) {
  const applications = useQuery({
    queryKey: ["applications"],
    queryFn: listApplications,
  });
  const savedVacancies = useQuery({
    // Same name and shape as the Saved jobs page, so the two share one copy.
    queryKey: ["saved-vacancies"],
    queryFn: () => listSavedVacancies(),
  });
  const unreadCount = useQuery({
    queryKey: ["unread-count"],
    queryFn: getUnreadCount,
  });
  const matches = useQuery({
    // Not "seeker-jobs": the Find jobs page keeps paged data under that name.
    queryKey: ["seeker-dashboard-matches", userId],
    queryFn: () => getMatches(false).then((page) => page.items),
  });

  const queries = [applications, savedVacancies, unreadCount, matches];
  return {
    applications: applications.data,
    savedVacancies: savedVacancies.data?.items,
    unreadCount: unreadCount.data,
    matchCount: matches.data?.length,
    isPending: queries.some((query) => query.isPending),
    error: queries.find((query) => query.isError)?.error,
    refetch: () => Promise.all(queries.map((query) => query.refetch())),
  };
}
