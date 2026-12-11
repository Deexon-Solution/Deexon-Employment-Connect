"use client";

import { useQuery } from "@tanstack/react-query";

import { employerKeys } from "@/services/employer/query-keys";
import { getMyEmployer } from "@/services/employer/profile";

/** Shares the profile across signed-in views without reusing it for another account. */
export function useEmployerProfile(userId?: string) {
  return useQuery({
    queryKey: userId ? employerKeys.forUser(userId).me : ["employer", "signed-out"],
    queryFn: getMyEmployer,
    enabled: Boolean(userId),
  });
}
