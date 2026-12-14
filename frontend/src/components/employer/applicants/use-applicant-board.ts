"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/services/auth";
import { listApplicants } from "@/services/employer/applicants";
import { employerKeys } from "@/services/employer/query-keys";
import { getMyVacancy } from "@/services/employer/vacancies";

import {
  buildApplicantTabs,
  countApplicantsByTab,
  filterApplicantsByTab,
  parseApplicantTab,
  type ApplicantTab,
} from "./applicant-tabs";

/** Loads applicants and the optional job, and keeps tab and panel state in the URL. */
export function useApplicantBoard(vacancyId?: string) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const activeTab = parseApplicantTab(searchParams.get("stage"));
  const selectedId = searchParams.get("applicant");
  const keys = user ? employerKeys.forUser(user.id) : null;
  const filters = vacancyId ? { vacancyId } : undefined;

  const applicantsQuery = useQuery({
    queryKey: keys
      ? keys.applicants(filters)
      : ["employer", "signed-out", "applicants", vacancyId ?? "all"],
    queryFn: () => listApplicants(filters),
    enabled: Boolean(user),
  });

  const vacancyQuery = useQuery({
    queryKey: keys && vacancyId ? keys.vacancy(vacancyId) : ["employer", "signed-out", "vacancy"],
    queryFn: () => getMyVacancy(vacancyId ?? ""),
    enabled: Boolean(user && vacancyId),
  });

  const applicants = useMemo(() => applicantsQuery.data ?? [], [applicantsQuery.data]);
  const counts = useMemo(() => countApplicantsByTab(applicants), [applicants]);
  const tabs = useMemo(() => buildApplicantTabs(counts), [counts]);
  const visibleApplicants = useMemo(
    () => filterApplicantsByTab(applicants, activeTab),
    [activeTab, applicants],
  );

  /** Keeps board state in the query string so back and forward behave as expected. */
  function updateSearch(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return {
    user,
    vacancy: vacancyQuery.data,
    isVacancyPending: Boolean(vacancyId && vacancyQuery.isPending),
    vacancyError: vacancyQuery.error,
    activeTab,
    selectedId,
    tabs,
    visibleApplicants,
    isPending: applicantsQuery.isPending,
    isError: applicantsQuery.isError,
    refetch: applicantsQuery.refetch,
    refetchVacancy: vacancyQuery.refetch,
    onTabChange: (tab: string) =>
      updateSearch({ stage: tab === "ALL" ? null : (tab as ApplicantTab) }),
    onSelect: (id: string) => updateSearch({ applicant: id }),
    onClosePanel: () => updateSearch({ applicant: null }),
  };
}
