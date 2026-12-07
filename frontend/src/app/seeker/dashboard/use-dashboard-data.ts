"use client";

import { useEffect, useState } from "react";

import { listApplications, listSavedVacancies } from "@/services/seeker";
import type { Application, Vacancy } from "@/types";

export function useDashboardData() {
  const [applications, setApplications] = useState<Application[]>();
  const [savedVacancies, setSavedVacancies] = useState<Vacancy[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([listApplications(), listSavedVacancies()])
      .then(([nextApplications, nextSavedVacancies]) => {
        setApplications(nextApplications);
        setSavedVacancies(nextSavedVacancies);
      })
      .catch(() => setError(true));
  }, []);

  return { applications, savedVacancies, error };
}
