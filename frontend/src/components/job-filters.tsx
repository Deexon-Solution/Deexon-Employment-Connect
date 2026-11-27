"use client";

import { useId, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useDialog } from "@/hooks/use-dialog";
import { useQuery } from "@tanstack/react-query";
import { listSkills } from "@/services/seeker";
import { Button, Card, Checkbox, ErrorState, Field, Input, Select, Skeleton } from "@/components/ui";
import {
  activeFilterCount,
  JOB_CATEGORIES,
  JOB_LOCATIONS,
  JOB_TYPES,
  jobFilterEntries,
  type JobFilterValues,
} from "@/lib/job-filters";

export function JobSearchForm({ initialValue, onSearch }: { initialValue: string; onSearch: (value: string) => void }) {
  const [state, setState] = useState({ initial: initialValue, value: initialValue });
  if (state.initial !== initialValue) setState({ initial: initialValue, value: initialValue });
  const value = state.initial === initialValue ? state.value : initialValue;
  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(value);
      }}
    >
      <label className="relative flex-1">
        <Search className="absolute left-3 top-3 size-5 text-muted" />
        <Input aria-label="Search jobs" className="pl-10" placeholder="Search roles, skills or employers" value={value} onChange={(event) => setState({ ...state, value: event.target.value })} />
      </label>
      <Button type="submit">Search</Button>
    </form>
  );
}

export function JobFiltersForm({ values, onChange }: { values: JobFilterValues; onChange: (values: JobFilterValues) => void }) {
  const [skillQuery, setSkillQuery] = useState("");
  const skillsQuery = useQuery({ queryKey: ["skills"], queryFn: listSkills, staleTime: Infinity });
  const skills = (skillsQuery.data ?? []).filter((skill) => skill.toLowerCase().includes(skillQuery.toLowerCase()));

  function update(partial: Partial<JobFilterValues>) {
    onChange({ ...values, ...partial });
  }

  function toggleSkill(skill: string) {
    update({ skills: values.skills.includes(skill) ? values.skills.filter((item) => item !== skill) : [...values.skills, skill] });
  }

  return (
    <div className="grid gap-4">
      <Field label="Category">
        <Select value={values.category} onChange={(event) => update({ category: event.target.value })}>
          <option value="">All categories</option>
          {JOB_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </Select>
      </Field>
      <Field label="Location">
        <Select value={values.location} onChange={(event) => update({ location: event.target.value })}>
          <option value="">All locations</option>
          {JOB_LOCATIONS.map((location) => <option key={location}>{location}</option>)}
        </Select>
      </Field>
      <Field label="Job type">
        <Select value={values.jobType} onChange={(event) => update({ jobType: event.target.value })}>
          <option value="">All job types</option>
          {JOB_TYPES.map((type) => <option key={type}>{type}</option>)}
        </Select>
      </Field>
      <Field label="Skills">
        <Input aria-label="Filter skills" placeholder="Find a skill" value={skillQuery} onChange={(event) => setSkillQuery(event.target.value)} />
        {skillsQuery.isLoading ? (
          <Skeleton className="h-24" />
        ) : skillsQuery.isError ? (
          <ErrorState onRetry={() => skillsQuery.refetch()} />
        ) : skills.length ? (
          <div className="grid max-h-48 gap-2 overflow-y-auto rounded-lg border border-border p-3">
            {skills.map((skill) => (
              <Checkbox key={skill} label={skill} checked={values.skills.includes(skill)} onChange={() => toggleSkill(skill)} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">No skills found.</p>
        )}
      </Field>
      <Field label="Accommodation">
        <Select value={values.accommodationProvided} onChange={(event) => update({ accommodationProvided: event.target.value as JobFilterValues["accommodationProvided"] })}>
          <option value="">Any accommodation</option>
          <option value="yes">Provided</option>
          <option value="no">Not provided</option>
        </Select>
      </Field>
      <Field label="Sharing">
        <Select value={values.accommodationSharing} onChange={(event) => update({ accommodationSharing: event.target.value as JobFilterValues["accommodationSharing"] })}>
          <option value="">Any sharing</option>
          <option value="shared">Shared</option>
          <option value="private">Private</option>
        </Select>
      </Field>
      <Field label="Accommodation cost">
        <Select value={values.accommodationCost} onChange={(event) => update({ accommodationCost: event.target.value as JobFilterValues["accommodationCost"] })}>
          <option value="">Any cost</option>
          <option value="free">Free</option>
          <option value="deducted">Deducted</option>
        </Select>
      </Field>
      <Field label="Distance">
        <Select value={values.distance} onChange={(event) => update({ distance: event.target.value as JobFilterValues["distance"] })}>
          <option value="">Any distance</option>
          <option value="on_site">On-site</option>
          <option value="walking">Walking distance</option>
          <option value="km">Up to a distance</option>
        </Select>
      </Field>
      {values.distance === "km" && (
        <Field label="Maximum distance (km)">
          <Input type="number" min={1} max={50} placeholder="e.g. 5" value={values.maxDistanceKm} onChange={(event) => update({ maxDistanceKm: event.target.value })} />
        </Field>
      )}
    </div>
  );
}

export function ActiveFilterChips({ values, onChange, onClearAll }: { values: JobFilterValues; onChange: (values: JobFilterValues) => void; onClearAll: () => void }) {
  const chips = jobFilterEntries(values);
  if (!chips.length) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          aria-label={`Remove ${chip.label}`}
          onClick={() => onChange({ ...values, ...chip.clear })}
          className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[.18em] text-secondary"
        >
          {chip.label}
          <X className="size-3" />
        </button>
      ))}
      <button type="button" className="text-sm text-secondary underline" onClick={onClearAll}>Clear all</button>
    </div>
  );
}

export function JobFilters({ values, onChange, onClearAll }: { values: JobFilterValues; onChange: (values: JobFilterValues) => void; onClearAll: () => void }) {
  const [open, setOpen] = useState(false);
  const filtersTitleId = useId();
  const panelRef = useDialog({ open, onClose: () => setOpen(false) });
  const count = activeFilterCount(values);

  return (
    <>
      <div className="lg:hidden">
        <Button variant="outline" className="w-full" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filters{count ? ` (${count})` : ""}
        </Button>
      </div>
      <aside className="hidden lg:block">
        <Card className="sticky top-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">Filters</h2>
            <button type="button" className="text-sm text-secondary underline disabled:opacity-50" onClick={onClearAll} disabled={!count}>Clear all</button>
          </div>
          <div className="mt-4">
            <JobFiltersForm values={values} onChange={onChange} />
          </div>
        </Card>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" tabIndex={-1} aria-hidden="true" className="absolute inset-0 bg-scrim" onClick={() => setOpen(false)} />
          <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={filtersTitleId} className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-border bg-surface shadow-xl">
            <div className="flex items-center justify-between border-b border-border p-4">
              <h2 id={filtersTitleId} className="text-xl">Filters</h2>
              <button type="button" aria-label="Close filters" className="rounded p-2" onClick={() => setOpen(false)}><X aria-hidden="true" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <JobFiltersForm values={values} onChange={onChange} />
            </div>
            <div className="grid gap-2 border-t border-border p-4">
              <Button onClick={() => setOpen(false)}>Show results</Button>
              <Button variant="outline" onClick={onClearAll} disabled={!count}>Clear all</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
