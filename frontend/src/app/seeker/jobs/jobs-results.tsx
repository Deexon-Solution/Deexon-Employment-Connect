import { ErrorState, LoadMore, Skeleton } from "@/components/ui";
import { VacancyList } from "@/components/vacancies";
import type { Vacancy } from "@/types";
import type { JobTab } from "@/app/seeker/jobs/jobs-header";

export function JobsResults({
  tab,
  items,
  visible,
  reasons,
  activeFilters,
  hasMore,
  isPending,
  isLoading,
  isError,
  onRetry,
  onClear,
  onLoadMore,
}: {
  tab: JobTab;
  items: Vacancy[];
  visible: Vacancy[];
  reasons: Record<string, string[]>;
  activeFilters: number;
  hasMore: boolean;
  isPending: boolean;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onClear?: () => void;
  onLoadMore: () => void;
}) {
  if (isLoading) {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    );
  }
  if (isError) {
    return <ErrorState onRetry={onRetry} />;
  }

  const emptyTitle =
    tab === "saved"
      ? activeFilters
        ? "No saved vacancies match your filters"
        : "No saved vacancies yet"
      : tab === "matches"
        ? "No matches yet"
        : "No vacancies match your filters";

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {items.length} result{items.length === 1 ? "" : "s"}
      </p>
      <VacancyList
        vacancies={visible}
        reasons={reasons}
        onClear={onClear}
        emptyTitle={emptyTitle}
      />
      <LoadMore hasMore={hasMore} loading={isPending} onClick={onLoadMore} />
    </>
  );
}
