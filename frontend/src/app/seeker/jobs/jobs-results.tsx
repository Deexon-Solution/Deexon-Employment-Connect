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

  const { emptyTitle, emptyMessage } = emptyText(tab, activeFilters > 0);

  return (
    <>
      <VacancyList
        vacancies={visible}
        reasons={reasons}
        onClear={onClear}
        emptyTitle={emptyTitle}
        emptyMessage={emptyMessage}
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

/** What to say when a tab has no jobs, depending on whether filters are narrowing it. */
function emptyText(tab: string, filtered: boolean) {
  if (filtered) {
    return {
      emptyTitle:
        tab === "saved" ? "No saved jobs match your filters" : "No jobs match your filters",
      emptyMessage: "Try fewer filters, or clear them to see everything.",
    };
  }
  if (tab === "saved") {
    return {
      emptyTitle: "No saved jobs yet",
      emptyMessage: "Save a job from Matches or All jobs and it will wait for you here.",
    };
  }
  if (tab === "matches") {
    return {
      emptyTitle: "No matches yet",
      emptyMessage:
        "Jobs that fit your skills and needs show here. Tick Show all vacancies, or check back soon.",
    };
  }
  return {
    emptyTitle: "No jobs available yet",
    emptyMessage: "New jobs appear here as soon as verified employers post them. Check back soon.",
  };
}
