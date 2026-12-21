"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useEmployerProfile } from "@/components/employer/use-employer-profile";
import { duplicateVacancy, listMyVacancies } from "@/services/employer/vacancies";
import { employerKeys } from "@/services/employer/query-keys";
import { useAuth } from "@/services/auth";
import type { EmployerVacancy } from "@/types";

import { countByJobTab, getJobTabStatus, getVacancyTitle, parseJobTab } from "./job-tabs";

export type JobsToast = {
  /** Shows the latest duplicate or close outcome. */
  message: string;
  /** Uses the error tone for a failed service call. */
  tone: "status" | "error";
};

/** Loads the jobs list, its tab state, and the duplicate and close feedback. */
export function useMyJobsList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: profile } = useEmployerProfile(user?.id);
  const activeTab = parseJobTab(searchParams.get("status"));
  const [vacancyToClose, setVacancyToClose] = useState<EmployerVacancy | null>(null);
  const [toast, setToast] = useState<JobsToast | null>(null);
  const keys = user ? employerKeys.forUser(user.id) : null;

  const {
    data: vacancies,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: keys ? keys.vacancies() : ["employer", "signed-out", "vacancies"],
    queryFn: () => listMyVacancies(),
    enabled: Boolean(user),
  });

  const duplicateMutation = useMutation({
    mutationFn: (vacancy: EmployerVacancy) => duplicateVacancy(vacancy.id),
    onSuccess: async (copy) => {
      if (keys) {
        await queryClient.invalidateQueries({ queryKey: keys.vacancyLists });
      }
      setToast({ message: `Draft copy created: ${getVacancyTitle(copy)}`, tone: "status" });
    },
    onError: (error) => {
      setToast({
        message: error instanceof Error ? error.message : "Could not duplicate this job.",
        tone: "error",
      });
    },
  });

  const counts = useMemo(() => countByJobTab(vacancies ?? []), [vacancies]);
  const visibleVacancies = useMemo(() => {
    const status = getJobTabStatus(activeTab);
    return (vacancies ?? []).filter((vacancy) => !status || vacancy.moderationStatus === status);
  }, [activeTab, vacancies]);

  /** Keeps the selected status tab in the URL without scrolling the page. */
  function handleTabChange(tabId: string) {
    router.replace(`${pathname}?status=${tabId}`, { scroll: false });
  }

  /** Reports a close and clears the confirmation. */
  function handleClosed() {
    setToast({ message: "Job closed. It no longer appears in search.", tone: "status" });
  }

  return {
    profile,
    userId: user?.id ?? "",
    activeTab,
    counts,
    visibleVacancies,
    isPending,
    isError,
    refetch,
    toast,
    vacancyToClose,
    onTabChange: handleTabChange,
    onDuplicate: (vacancy: EmployerVacancy) => duplicateMutation.mutate(vacancy),
    onCloseRequest: setVacancyToClose,
    onCloseDialog: () => setVacancyToClose(null),
    onClosed: handleClosed,
    onDismissToast: () => setToast(null),
  };
}
