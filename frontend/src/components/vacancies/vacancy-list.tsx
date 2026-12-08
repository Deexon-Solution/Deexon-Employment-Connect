"use client";

import { Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button, EmptyState } from "@/components/ui";
import { JobDetailPanel } from "@/components/vacancies/job-detail-panel";
import { VacancyCard, VacancyCardSkeleton } from "@/components/vacancies/vacancy-card";
import type { Vacancy } from "@/types";

type VacancyListProps = {
  vacancies: Vacancy[];
  reasons?: Record<string, string[]>;
  onClear?: () => void;
  emptyTitle?: string;
  emptyMessage?: string;
  emptyAction?: React.ReactNode;
};

function VacancyListContent({
  vacancies,
  reasons,
  onClear,
  emptyTitle,
  emptyMessage,
  emptyAction,
}: VacancyListProps) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const currentJobSlug = searchParams.get("job");
  const currentJob = vacancies.find((vacancy) => vacancy.slug === currentJobSlug);

  function updateJobParameter(slug?: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set("job", slug);
    } else {
      params.delete("job");
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  function openJob(vacancy: Vacancy) {
    router.push(updateJobParameter(vacancy.slug), { scroll: false });
  }

  function closeJob() {
    router.replace(updateJobParameter(), { scroll: false });
  }

  if (!vacancies.length) {
    return (
      <EmptyState
        title={emptyTitle ?? "No vacancies match your filters"}
        message={emptyMessage}
        action={
          emptyAction ??
          (onClear ? (
            <Button variant="outline" onClick={onClear}>
              Clear filters
            </Button>
          ) : undefined)
        }
      />
    );
  }

  return (
    <>
      <div
        className="grid gap-[22px]"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(330px, 100%), 1fr))" }}
      >
        {vacancies.map((vacancy) => (
          <VacancyCard key={vacancy.id} vacancy={vacancy} onOpen={openJob} />
        ))}
      </div>
      {currentJob && (
        <JobDetailPanel
          vacancy={currentJob}
          reasons={reasons?.[currentJob.id]}
          onClose={closeJob}
        />
      )}
    </>
  );
}

function VacancyListFallback() {
  return (
    <div
      className="grid gap-[22px]"
      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(330px, 100%), 1fr))" }}
      aria-hidden="true"
    >
      <VacancyCardSkeleton />
      <VacancyCardSkeleton />
    </div>
  );
}

export function VacancyList(props: VacancyListProps) {
  return (
    <Suspense fallback={<VacancyListFallback />}>
      <VacancyListContent {...props} />
    </Suspense>
  );
}
