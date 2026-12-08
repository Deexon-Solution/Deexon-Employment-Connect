import { Skeleton } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { VacancyGridSkeleton } from "@/components/vacancies/vacancy-grid-skeleton";

export function JobPageSkeleton({
  withTabs = false,
  withFilters = false,
  className,
}: {
  withTabs?: boolean;
  withFilters?: boolean;
  className?: string;
}) {
  return (
    <div aria-busy="true" className={cn("flex flex-col gap-[22px]", className)} role="status">
      <span className="sr-only">Loading jobs</span>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-4">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-14 w-64" />
        </div>
        {withTabs && <Skeleton className="h-11 w-72 max-w-full" />}
      </div>
      {withFilters && (
        <>
          <Skeleton className="h-[52px] w-full" />
          <Skeleton className="h-[72px] w-full" />
        </>
      )}
      <VacancyGridSkeleton />
    </div>
  );
}
