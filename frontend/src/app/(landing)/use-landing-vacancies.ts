"use client";

import { useQuery } from "@tanstack/react-query";

import { listVacancies } from "@/services/seeker";

/** Loads the first page of public jobs once for every landing section, with the API's total. */
export function useLandingVacancies() {
  return useQuery({
    queryKey: ["landing-vacancies"],
    queryFn: () => listVacancies(),
  });
}
