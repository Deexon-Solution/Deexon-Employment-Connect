"use client";

import { useId, useState } from "react";
import Link from "next/link";

import { ErrorState, SectionLabel, Skeleton, Tabs } from "@/components/ui";
import { jobsHref, emptyJobFilters, jobFiltersToParams, JOB_CATEGORIES } from "@/lib/job-filters";

import { landingImages } from "./landing-images";
import { PhotoBlock } from "./photo-block";
import { useLandingVacancies } from "./use-landing-vacancies";

const cities = [
  { name: "Lagos", image: landingImages.cityLagos, tone: "bg-[#1C1C1E]" },
  { name: "Abuja", image: landingImages.cityAbuja, tone: "bg-[#2A2A2D]" },
  {
    name: "Port Harcourt",
    image: landingImages.cityPortHarcourt,
    tone: "bg-[#232325]",
  },
  { name: "Kano", image: landingImages.cityKano, tone: "bg-[#303033]" },
];

const fields = [
  { id: "all", label: "ALL FIELDS" },
  ...JOB_CATEGORIES.slice(0, 3).map((category) => ({
    id: category,
    label: category.toUpperCase(),
  })),
];

export function CitiesSection() {
  const query = useLandingVacancies();
  const tabsId = useId();
  const [field, setField] = useState("all");
  const category = field === "all" ? "" : field;
  const vacancies = query.data ?? [];

  return (
    <section className="border-b border-border">
      <div className="container-page flex flex-col gap-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-3">
            <SectionLabel index="03 / 03" label="BY CITY" />
            <h2 className="m-0 font-display text-5xl leading-none">WHERE THE WORK IS</h2>
          </div>
          <Tabs
            id={tabsId}
            label="Job fields"
            tabs={fields}
            active={field}
            onChange={setField}
            className="flex-wrap"
          />
        </div>
        <div
          role="tabpanel"
          id={`${tabsId}-panel-${field}`}
          aria-labelledby={`${tabsId}-tab-${field}`}
          tabIndex={0}
        >
          {query.isError ? (
            <ErrorState onRetry={() => void query.refetch()} />
          ) : (
            <div className="grid grid-cols-4 gap-4 max-[639px]:grid-cols-2">
              {cities.map((city) => {
                const count = vacancies.filter(
                  (vacancy) =>
                    vacancy.status === "OPEN" &&
                    vacancy.location === city.name &&
                    (!category || vacancy.category === category),
                ).length;
                const filters = { ...emptyJobFilters(), location: city.name, category };

                return (
                  <Link
                    key={city.name}
                    href={jobsHref("/vacancies", jobFiltersToParams(filters))}
                    className="flex min-w-0 flex-col gap-2.5"
                  >
                    <PhotoBlock
                      image={city.image}
                      tone={city.tone}
                      className="aspect-[3/4] w-full"
                    />
                    <span className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display text-[22px]">{city.name.toUpperCase()}</span>
                      {query.isLoading ? (
                        <Skeleton className="h-4 w-16" />
                      ) : (
                        <span className="text-[12px] text-secondary">{count} jobs</span>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
