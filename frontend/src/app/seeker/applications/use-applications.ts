"use client";

import { useEffect, useState } from "react";

import { isNotFoundError } from "@/lib/errors";
import { getVacancy, listApplications } from "@/services/seeker";
import type { Application, Vacancy } from "@/types";

export function useApplications() {
  const [applications, setApplications] = useState<Application[]>();
  const [vacancies, setVacancies] = useState<Record<string, Vacancy>>({});
  const [error, setError] = useState(false);

  useEffect(() => {
    listApplications()
      .then(async (items) => {
        setApplications(items);
        const foundVacancies = await Promise.all(
          items.map((item) =>
            getVacancy(item.vacancyId).catch((caught) => {
              if (isNotFoundError(caught)) {
                return undefined;
              }
              throw caught;
            }),
          ),
        );
        const availableVacancies = foundVacancies.filter((item): item is Vacancy => Boolean(item));
        setVacancies(Object.fromEntries(availableVacancies.map((item) => [item.id, item])));
      })
      .catch(() => setError(true));
  }, []);

  return { applications, vacancies, error };
}
