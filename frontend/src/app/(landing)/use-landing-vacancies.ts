"use client";

import { useQuery } from "@tanstack/react-query";

import { listVacancies } from "@/services/seeker";

export function useLandingVacancies() {
  return useQuery({
    queryKey: ["landing-vacancies"],
    queryFn: () => listVacancies().then((page) => page.items),
  });
}
