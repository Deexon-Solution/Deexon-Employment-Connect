"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Search } from "lucide-react";

import { Button, Input, SectionLabel, Select } from "@/components/ui";
import { emptyJobFilters, JOB_LOCATIONS, jobFiltersToParams, jobsHref } from "@/lib/job-filters";

import { landingContent } from "./landing-content";
import { landingImages } from "./landing-images";
import { PhotoBlock } from "./photo-block";

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = { ...emptyJobFilters(), search, location };
    router.push(jobsHref("/vacancies", jobFiltersToParams(values)));
  }

  return (
    <section className="border-b border-border">
      <div className="container-page flex flex-wrap items-center gap-12 pt-14 pb-20 max-[639px]:pt-8 max-[639px]:pb-16">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-[26px]">
          <SectionLabel index="01 / 03" label="JOBS ACROSS NIGERIA" />
          <div className="relative pb-[clamp(90px,10vw,150px)] max-[639px]:pb-0">
            <h1 className="m-0 font-display text-[clamp(56px,9vw,128px)] leading-[.92] normal-case">
              FIND WORK.
              <br />
              SETTLE IN.
            </h1>
            <p
              aria-hidden="true"
              className="script-accent absolute right-[2%] bottom-0 m-0 rotate-[-8deg] text-[clamp(52px,6vw,84px)] max-[639px]:static max-[639px]:mt-[32px] max-[639px]:text-right max-[639px]:text-[44px]"
            >
              with a place to stay
            </p>
          </div>
          <p className="mt-[18px] mb-0 max-w-[440px] text-[14px] leading-[1.7] tracking-[.1em] uppercase">
            {landingContent.hero}
          </p>
          <form
            role="search"
            onSubmit={submitSearch}
            className="flex max-w-[560px] flex-wrap border border-ink bg-surface"
          >
            <label className="flex min-w-0 flex-[2_1_220px] items-center gap-2.5 px-4">
              <span className="sr-only">Job title</span>
              <Search className="size-4 shrink-0 text-ink" aria-hidden="true" />
              <Input
                type="text"
                placeholder="Job title or skill"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="!h-auto min-w-0 !border-0 !bg-transparent !text-[15px] px-0 py-[15px] shadow-none"
              />
            </label>
            <label className="flex min-w-0 flex-[1_1_140px] items-center border-l border-border px-[14px] max-[639px]:basis-full max-[639px]:border-l-0 max-[639px]:border-t">
              <span className="sr-only">City</span>
              <Select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="!h-auto !border-0 !bg-transparent !text-[15px] px-0 py-[15px] pr-8"
              >
                <option value="">Any city</option>
                {JOB_LOCATIONS.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </Select>
            </label>
            <Button
              type="submit"
              className="min-h-[50px] flex-none px-[22px] !text-[12px] !font-semibold !tracking-[.12em] max-[639px]:w-full"
            >
              FIND JOBS →
            </Button>
          </form>
        </div>

        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-4">
          <div className="relative grid min-h-[460px] grid-cols-5 grid-rows-6 gap-3 max-[639px]:min-h-[300px]">
            <span
              aria-hidden="true"
              className="absolute top-[-14px] right-[-10px] z-0 size-[360px] rounded-full bg-accent max-[639px]:h-auto max-[639px]:w-[64%] max-[639px]:aspect-square"
            />
            <PhotoBlock
              image={landingImages.heroMain}
              tone="bg-[#1C1C1E]"
              className="z-10 col-start-1 col-end-4 row-start-1 row-end-7"
            />
            <PhotoBlock
              image={landingImages.heroWorkplace}
              tone="bg-[#1C1C1E]"
              className="z-10 col-start-4 col-end-6 row-start-2 row-end-4"
            />
            <PhotoBlock
              image={landingImages.heroStaffRoom}
              tone="bg-[#2A2A2D]"
              className="z-10 col-start-4 col-end-6 row-start-4 row-end-7"
            />
          </div>
          <p className="m-0 text-right text-[11px] leading-[1.6] tracking-[.14em]">
            VERIFIED
            <br />
            EMPLOYERS
            <br />
            ONLY
          </p>
        </div>
      </div>
    </section>
  );
}
