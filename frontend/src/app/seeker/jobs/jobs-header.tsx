import { Tabs } from "@/components/ui";
import { ActiveFilterChips, JobSearchForm } from "@/components/job-filters";
import type { JobFilterValues } from "@/lib/job-filters";

export type JobTab = "matches" | "all" | "saved";

const TABS = [
  { id: "matches", label: "Matches for you" },
  { id: "all", label: "All vacancies" },
  { id: "saved", label: "Saved" },
];

export function JobsHeader({
  tabsId,
  tab,
  values,
  onTabChange,
  onSearch,
  onFilterChange,
  onClearAll,
}: {
  tabsId: string;
  tab: JobTab;
  values: JobFilterValues;
  onTabChange: (tab: string) => void;
  onSearch: (search: string) => void;
  onFilterChange: (values: JobFilterValues) => void;
  onClearAll: () => void;
}) {
  return (
    <>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">Find jobs</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl">Opportunities that fit</h1>
        <Tabs id={tabsId} tabs={TABS} active={tab} onChange={onTabChange} />
      </div>
      <div className="mt-6">
        <JobSearchForm initialValue={values.search} onSearch={onSearch} />
      </div>
      <ActiveFilterChips values={values} onChange={onFilterChange} onClearAll={onClearAll} />
    </>
  );
}
