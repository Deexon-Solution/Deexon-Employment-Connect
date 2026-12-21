"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { confirmPlacementAsEmployer } from "@/services/employer/applicants";
import { employerKeys } from "@/services/employer/query-keys";

/** Confirms one placement and refreshes every employer view that shows it. */
export function useConfirmPlacement(applicationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => confirmPlacementAsEmployer(applicationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: employerKeys.all }),
  });
}
