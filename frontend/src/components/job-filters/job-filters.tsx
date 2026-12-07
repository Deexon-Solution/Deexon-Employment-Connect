"use client";

import { useId, useState } from "react";

import { SlidersHorizontal, X } from "lucide-react";

import { Button, Card } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { useDialog } from "@/hooks/use-dialog";
import type { JobFilterValues } from "@/lib/job-filters";
import { JobFiltersForm } from "@/components/job-filters/job-filters-form";
import { activeFilterCount } from "@/lib/job-filters";

export function JobFilters({
  values,
  onChange,
  onClearAll,
}: {
  values: JobFilterValues;
  onChange: (values: JobFilterValues) => void;
  onClearAll: () => void;
}) {
  const [open, setOpen] = useState(false);
  const filtersTitleId = useId();
  const panelRef = useDialog({ open, onClose: () => setOpen(false) });
  const count = activeFilterCount(values);

  return (
    <>
      <div className="lg:hidden">
        <Button variant="outline" className="w-full" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filters{count ? ` (${count})` : ""}
        </Button>
      </div>
      <aside className="hidden lg:block">
        <Card className="sticky top-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl">Filters</h2>
            <button
              type="button"
              className="text-sm text-secondary underline disabled:opacity-50"
              onClick={onClearAll}
              disabled={!count}
            >
              Clear all
            </button>
          </div>
          <div className="mt-4">
            <JobFiltersForm values={values} onChange={onChange} />
          </div>
        </Card>
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-0 bg-scrim"
            onClick={() => setOpen(false)}
          />
          <div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={filtersTitleId}
            className={cn(
              "absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-border",
              "bg-surface shadow-xl",
            )}
          >
            <div className="flex items-center justify-between border-b border-border p-4">
              <h2 id={filtersTitleId} className="text-xl">
                Filters
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                className="rounded p-2"
                onClick={() => setOpen(false)}
              >
                <X aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <JobFiltersForm values={values} onChange={onChange} />
            </div>
            <div className="grid gap-2 border-t border-border p-4">
              <Button onClick={() => setOpen(false)}>Show results</Button>
              <Button variant="outline" onClick={onClearAll} disabled={!count}>
                Clear all
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
