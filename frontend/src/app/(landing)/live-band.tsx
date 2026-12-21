"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { CountUp } from "@/components/motion";
import { Skeleton } from "@/components/ui";
import { VacancyCard } from "@/components/vacancies";
import type { Vacancy } from "@/types";

import { useLandingVacancies } from "./use-landing-vacancies";

/** One figure in the band, worked out from the live job list. */
type LiveFigure = {
  /** The number shown large. */
  value: number;
  /** What the number counts. */
  label: string;
  /** One line explaining it. */
  note: string;
};

/** Works out the band's figures from the open jobs on the first page and the API total. */
function countFigures(vacancies: Vacancy[], total?: number): LiveFigure[] {
  const open = vacancies.filter((vacancy) => vacancy.status === "OPEN");
  const employers = new Set(open.map((vacancy) => vacancy.employerId));
  const cities = new Set(open.map((vacancy) => vacancy.location));
  return [
    { value: total ?? open.length, label: "Open jobs", note: "Live right now, every one checked." },
    { value: employers.size, label: "Employers hiring", note: "Verified before they could post." },
    { value: cities.size, label: "Cities", note: "With rooms shown before you apply." },
  ];
}

/** Renders one live figure; a skeleton stands in while the jobs load. */
function Figure({ figure, isLoading }: { figure: LiveFigure; isLoading: boolean }) {
  return (
    <div
      data-reveal=""
      className="flex flex-col gap-2 border-r border-line-dark py-2 pr-3 last:border-r-0 sm:pr-8"
    >
      {isLoading ? (
        <Skeleton tone="dark" className="h-12 w-16" />
      ) : (
        <CountUp
          value={figure.value}
          className="font-display text-[44px] leading-none sm:text-[56px]"
        />
      )}
      <span className="text-[15px] font-semibold">{figure.label}</span>
      <span className="text-[13px] leading-relaxed text-on-dark-muted max-sm:hidden">
        {figure.note}
      </span>
    </div>
  );
}

/** Shows the newest job, a skeleton while loading, or a note when no job is open yet. */
function FeaturedJob({ vacancy, isLoading }: { vacancy?: Vacancy; isLoading: boolean }) {
  if (isLoading) {
    return <Skeleton tone="dark" className="aspect-[4/3] w-full rounded-[26px]" />;
  }
  if (!vacancy) {
    return (
      <p className="m-0 rounded-[26px] border border-line-dark p-6 text-[15px] text-on-dark-muted">
        New jobs from verified employers appear here as soon as they go live.
      </p>
    );
  }
  return <VacancyCard vacancy={vacancy} href={`/vacancies?job=${vacancy.slug}`} />;
}

/** The dark band under the hero: live figures and the newest job as a featured card. */
export function LiveBand() {
  const query = useLandingVacancies();
  const vacancies = query.data?.items ?? [];
  const figures = countFigures(vacancies, query.data?.pageInfo.total);
  const featured = vacancies.find((vacancy) => vacancy.status === "OPEN");

  return (
    <section className="on-dark bg-ink text-on-dark">
      <div className="container-page grid gap-10 py-16 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div className="flex flex-col gap-8">
          <p className="m-0 label-caps text-on-dark-muted">Live on DX Connect</p>
          <div className="grid grid-cols-3 gap-4 sm:gap-6">
            {figures.map((figure) => (
              <Figure key={figure.label} figure={figure} isLoading={query.isLoading} />
            ))}
          </div>
          <Link
            href="/vacancies"
            className="inline-flex w-fit min-h-11 items-center gap-2 label-caps text-on-dark"
          >
            See every open job
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div data-reveal="right" className="flex flex-col gap-3">
          <p className="m-0 label-caps text-on-dark-muted">Newest job</p>
          <FeaturedJob vacancy={featured} isLoading={query.isLoading} />
        </div>
      </div>
    </section>
  );
}
