import { Checkbox } from "@/components/ui";
import { cn } from "@/components/ui/cn";

export function MatchVacancyBanner({
  showAll,
  needsAccommodation,
  onChange,
}: {
  showAll: boolean;
  needsAccommodation: boolean;
  onChange: (showAll: boolean) => void;
}) {
  return (
    <div
      className={cn(
        "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg",
        "border border-border p-3",
      )}
    >
      <Checkbox
        label="Show all vacancies"
        checked={showAll}
        onChange={(event) => onChange(event.target.checked)}
      />
      <p className="text-sm text-muted">
        {showAll
          ? "Including vacancies without accommodation"
          : needsAccommodation
            ? "Only vacancies with accommodation"
            : "All open vacancies are included"}
      </p>
    </div>
  );
}
