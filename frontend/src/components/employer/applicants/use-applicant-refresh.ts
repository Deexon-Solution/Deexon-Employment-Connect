"use client";

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { employerKeys } from "@/services/employer/query-keys";

/** Refreshes every employer view that changes after an applicant action. */
export function useApplicantRefresh(applicationId: string, userId?: string) {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    if (!userId) {
      return;
    }
    const keys = employerKeys.forUser(userId);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: keys.applicantLists }),
      queryClient.invalidateQueries({ queryKey: keys.applicant(applicationId) }),
      queryClient.invalidateQueries({ queryKey: keys.interviews }),
      queryClient.invalidateQueries({ queryKey: keys.offers }),
      queryClient.invalidateQueries({ queryKey: keys.placements }),
      queryClient.invalidateQueries({ queryKey: keys.vacancyLists }),
      queryClient.invalidateQueries({ queryKey: keys.dashboard }),
    ]);
  }, [applicationId, queryClient, userId]);
}
