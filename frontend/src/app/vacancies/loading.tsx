import { PublicShell } from "@/components/shells";
import { JobPageSkeleton } from "@/components/job-filters";

export default function VacanciesLoading() {
  return (
    <PublicShell>
      <JobPageSkeleton withFilters className="container-page pt-[44px] pb-16 max-[639px]:pt-7" />
    </PublicShell>
  );
}
