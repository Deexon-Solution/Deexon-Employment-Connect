"use client";

import { useQuery } from "@tanstack/react-query";

import { listApplications } from "@/services/seeker";

export function useApplications() {
  return useQuery({
    queryKey: ["applications"],
    queryFn: listApplications,
  });
}
