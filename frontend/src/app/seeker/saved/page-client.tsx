"use client";

import { useQuery } from "@tanstack/react-query";
import { listSavedVacancies } from "@/services/seeker";
import { VacancyList } from "@/components/vacancies";
import { ErrorState, Skeleton } from "@/components/ui";

export default function SavedVacancies() {
  const query = useQuery({ queryKey: ["saved-vacancies"], queryFn: () => listSavedVacancies() });
  if (query.isLoading) {
    return <Skeleton className="h-96" />;
  }
  if (query.isError) {
    return <ErrorState onRetry={() => query.refetch()} />;
  }
  const items = query.data ?? [];
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Saved</p>
      <h1 className="mt-3 text-4xl">Saved vacancies</h1>
      <div className="mt-8">
        <VacancyList vacancies={items} emptyTitle="No saved vacancies yet" />
      </div>
    </div>
  );
}
