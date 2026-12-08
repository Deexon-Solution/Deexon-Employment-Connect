import { ErrorState, LoadMore } from "@/components/ui";
import { VacancyList } from "@/components/vacancies";
import { VacancyGridSkeleton } from "@/components/vacancies/vacancy-grid-skeleton";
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
    return <VacancyGridSkeleton />;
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
      <VacancyList
        vacancies={visible}
        reasons={reasons}
        onClear={onClear}
        emptyTitle={emptyTitle}
      />
      <LoadMore
        hasMore={hasMore}
        loading={isPending}
        onClick={onLoadMore}
        label="Load more jobs"
        shown={visible.length}
        total={items.length}
      />
    </>
  );
}
