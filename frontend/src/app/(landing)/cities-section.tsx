"use client";

import { useId, useState } from "react";
import Link from "next/link";

import { ErrorState, SectionLabel, Skeleton, Tabs } from "@/components/ui";
import { emptyJobFilters, JOB_CATEGORIES, jobFiltersToParams, jobsHref } from "@/lib/job-filters";
import type { Vacancy } from "@/types";

import { landingImages, type LandingImage } from "./landing-images";
import { PhotoBlock } from "./photo-block";
import { useLandingVacancies } from "./use-landing-vacancies";

/** How many job fields get their own tab beside "All fields". */
const FIELD_TAB_COUNT = 3;

const CITIES: Array<{ name: string; image: LandingImage }> = [
  { name: "Lagos", image: landingImages.cityLagos },
  { name: "Abuja", image: landingImages.cityAbuja },
  { name: "Port Harcourt", image: landingImages.cityPortHarcourt },
  { name: "Kano", image: landingImages.cityKano },
];

const FIELDS = [
  { id: "all", label: "All fields" },
  ...JOB_CATEGORIES.slice(0, FIELD_TAB_COUNT).map((category) => ({
    id: category,
    label: category,
  })),
];

/** Counts open jobs in a city, optionally in one field. */
function countJobs(vacancies: Vacancy[], city: string, category: string): number {
  return vacancies.filter(
    (vacancy) =>
      vacancy.status === "OPEN" &&
      vacancy.location === city &&
      (!category || vacancy.category === category),
  ).length;
}

/** Renders one city as a photo card with its job count over the photo. */
function CityCard({
  city,
  count,
  category,
}: {
  city: (typeof CITIES)[number];
  count: number | null;
  category: string;
}) {
  const filters = { ...emptyJobFilters(), location: city.name, category };
  return (
    <Link
      href={jobsHref("/vacancies", jobFiltersToParams(filters))}
      data-reveal=""
      className="group relative block rounded-[28px] hover-lift"
    >
      <PhotoBlock
        image={city.image}
        sizes="(max-width: 639px) 50vw, 25vw"
        className="aspect-[3/4] w-full"
        imageClassName="group-hover:scale-[1.06]"
      />
      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-[18px] bg-surface-raised/95 px-4 py-3 backdrop-blur">
        <span className="min-w-0 truncate text-[15px] font-bold">{city.name}</span>
        {count === null ? (
          <Skeleton className="h-4 w-12" />
        ) : (
          <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-muted">
            {count === 1 ? "1 job" : `${count} jobs`}
          </span>
        )}
      </span>
    </Link>
  );
}

/** Jobs by city, filterable by field. */
export function CitiesSection() {
  const query = useLandingVacancies();
  const tabsId = useId();
  const [field, setField] = useState("all");
  const category = field === "all" ? "" : field;
  const vacancies = query.data?.items ?? [];

  return (
    <section className="bg-surface-raised">
      <div className="container-page flex flex-col gap-8 py-16 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div data-reveal="" className="flex flex-col gap-4">
            <SectionLabel label="By city" />
            <h2 className="m-0">Where the work is.</h2>
          </div>
          <Tabs id={tabsId} label="Job fields" tabs={FIELDS} active={field} onChange={setField} />
        </div>
        <div
          role="tabpanel"
          id={`${tabsId}-panel-${field}`}
          aria-labelledby={`${tabsId}-tab-${field}`}
        >
          {query.isError ? (
            <ErrorState onRetry={() => void query.refetch()} />
          ) : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {CITIES.map((city) => (
                <CityCard
                  key={city.name}
                  city={city}
                  category={category}
                  count={query.isLoading ? null : countJobs(vacancies, city.name, category)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
