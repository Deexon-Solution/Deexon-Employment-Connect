"use client";

import { useEffect, useState } from "react";
import { listSavedVacancies } from "@/services/seeker";
import { VacancyList } from "@/components/vacancies";
import { EmptyState, Skeleton } from "@/components/ui";
import type { Vacancy } from "@/types";

export default function SavedVacancies() {
  const [items, setItems] = useState<Vacancy[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    listSavedVacancies().then(setItems).catch(() => setError(true));
  }, []);
  if (error) return <p className="text-danger">Unable to load saved vacancies. Please refresh and try again.</p>;
  if (!items) return <Skeleton className="h-96" />;
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Saved</p>
      <h1 className="mt-3 text-4xl">Saved vacancies</h1>
      <div className="mt-8">
        {items.length ? <VacancyList vacancies={items} /> : <EmptyState title="No saved vacancies yet" />}
      </div>
    </div>
  );
}
