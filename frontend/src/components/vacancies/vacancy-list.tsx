import { Button, EmptyState } from "@/components/ui";
import type { Vacancy } from "@/types";
import { VacancyCard } from "@/components/vacancies/vacancy-card";

export function VacancyList({
  vacancies,
  reasons,
  onClear,
  emptyTitle = "No vacancies match your filters",
  emptyAction,
}: {
  vacancies: Vacancy[];
  reasons?: Record<string, string[]>;
  onClear?: () => void;
  emptyTitle?: string;
  emptyAction?: React.ReactNode;
}) {
  if (!vacancies.length) {
    return (
      <EmptyState
        title={emptyTitle}
        action={
          emptyAction ??
          (onClear ? (
            <Button variant="outline" onClick={onClear}>
              Clear filters
            </Button>
          ) : undefined)
        }
      />
    );
  }
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {vacancies.map((vacancy) => (
        <VacancyCard key={vacancy.id} vacancy={vacancy} reasons={reasons?.[vacancy.id]} />
      ))}
    </div>
  );
}
