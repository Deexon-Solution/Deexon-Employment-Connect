import { X } from "lucide-react";

import { cn } from "@/components/ui/cn";
import { jobFilterEntries, type JobFilterValues } from "@/lib/job-filters";

export function ActiveFilterChips({
  values,
  onChange,
  onClearAll,
}: {
  values: JobFilterValues;
  onChange: (values: JobFilterValues) => void;
  onClearAll: () => void;
}) {
  const chips = jobFilterEntries(values);
  if (!chips.length) {
    return null;
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          aria-label={`Remove ${chip.label}`}
          onClick={() => onChange({ ...values, ...chip.clear })}
          className={cn(
            "inline-flex min-h-11 items-center gap-2 border border-border px-2.5 py-1",
            "label-caps text-secondary",
          )}
        >
          {chip.label}
          <X className="size-4" aria-hidden="true" />
        </button>
      ))}
      <button type="button" className="text-sm text-secondary underline" onClick={onClearAll}>
        Clear all
      </button>
    </div>
  );
}
