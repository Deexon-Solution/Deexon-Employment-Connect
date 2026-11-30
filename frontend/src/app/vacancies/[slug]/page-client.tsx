"use client";

import { PublicShell } from "@/components/shells";
import { VacancyDetailRoute } from "@/components/vacancy-detail-route";

export default function PublicVacancyDetail() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <VacancyDetailRoute backHref="/vacancies" backLabel="Back to vacancies" />
      </div>
    </PublicShell>
  );
}
