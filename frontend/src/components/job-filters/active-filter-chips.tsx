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
            "inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1",
            "font-mono text-[11px] uppercase tracking-[.18em] text-secondary",
          )}
        >
          {chip.label}
          <X className="size-3" />
        </button>
      ))}
      <button type="button" className="text-sm text-secondary underline" onClick={onClearAll}>
        Clear all
      </button>
    </div>
  );
}
