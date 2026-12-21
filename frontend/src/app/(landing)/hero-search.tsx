"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { Button } from "@/components/ui";
import { emptyJobFilters, JOB_LOCATIONS, jobFiltersToParams, jobsHref } from "@/lib/job-filters";

/** Renders the hero's job search (title and city) and sends the visitor to the filtered jobs. */
export function HeroSearch() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  /** Opens the jobs page with the typed search and chosen city as filters. */
  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const filters = { ...emptyJobFilters(), search, location };
    router.push(jobsHref("/vacancies", jobFiltersToParams(filters)));
  }

  return (
    <form
      role="search"
      onSubmit={handleSearchSubmit}
      className="flex max-w-[600px] flex-col gap-2 rounded-[26px] border border-border bg-surface-raised p-2 shadow-card sm:flex-row sm:items-center sm:rounded-full"
    >
      <label className="flex min-w-0 flex-[2] items-center gap-2.5 px-4">
        <span className="sr-only">Job title or skill</span>
        <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          type="text"
          placeholder="Job title or skill"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-h-12 w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
        />
      </label>
      <label className="flex min-w-0 flex-1 items-center border-border px-4 max-sm:border-t sm:border-l">
        <span className="sr-only">City</span>
        <select
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          className="min-h-12 w-full min-w-0 cursor-pointer bg-transparent text-[15px] outline-none"
        >
          <option value="">Any city</option>
          {JOB_LOCATIONS.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </label>
      <Button type="submit" className="shrink-0 max-sm:w-full">
        Find jobs
      </Button>
    </form>
  );
}
