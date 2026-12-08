"use client";

import { VacancyCardSkeleton } from "@/components/vacancies/vacancy-card";

export function VacancyGridSkeleton() {
  return (
    <div
      className="grid gap-[22px]"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(330px, 100%), 1fr))" }}
      aria-label="Loading jobs"
      role="status"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <VacancyCardSkeleton key={index} />
      ))}
    </div>
  );
}
