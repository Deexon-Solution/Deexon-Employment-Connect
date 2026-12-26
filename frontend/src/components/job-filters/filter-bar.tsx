"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { CSSProperties } from "react";

import { Chip, FilterButton } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { jobFilterEntries, type JobFilterValues } from "@/lib/job-filters";
import { FilterPopover, type FilterGroup } from "@/components/job-filters/filter-popover";

const groups: Array<{ id: FilterGroup; label: string }> = [
  { id: "category", label: "Category" },
  { id: "location", label: "Location" },
  { id: "jobType", label: "Job type" },
  { id: "skills", label: "Skills" },
  { id: "accommodation", label: "Accommodation" },
];

const accommodationKeys = new Set([
  "accommodationProvided",
  "accommodationSharing",
  "accommodationCost",
  "distance",
]);

const groupClearValues: Record<FilterGroup, Partial<JobFilterValues>> = {
  category: { category: "" },
  location: { location: "" },
  jobType: { jobType: "" },
  skills: { skills: [] },
  accommodation: {
    accommodationProvided: "",
    accommodationSharing: "",
    accommodationCost: "",
    distance: "",
    maxDistanceKm: "",
  },
};

const countForGroup = (group: FilterGroup, values: JobFilterValues) => {
  if (group === "category") {
    return values.category ? 1 : 0;
  }
  if (group === "location") {
    return values.location ? 1 : 0;
  }
  if (group === "jobType") {
    return values.jobType ? 1 : 0;
  }
  if (group === "skills") {
    return values.skills.length;
  }
  return jobFilterEntries(values).filter((entry) => accommodationKeys.has(entry.key)).length;
};

export function FilterBar({
  values,
  total,
  onChange,
  onClearAll,
}: {
  values: JobFilterValues;
  total: number;
  onChange: (values: JobFilterValues) => void;
  onClearAll: () => void;
}) {
  const barId = useId();
  const barRef = useRef<HTMLDivElement>(null);
  const filterRowRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [openGroup, setOpenGroup] = useState<FilterGroup | null>(null);
  const [position, setPosition] = useState({ left: 0, top: 0 });
  const entries = jobFilterEntries(values);
  const popoverId = openGroup ? `${barId}-${openGroup}-popover` : undefined;

  const triggerId = useCallback((group: FilterGroup) => `${barId}-${group}-button`, [barId]);

  const positionPopover = useCallback(
    (group: FilterGroup) => {
      const root = barRef.current?.getBoundingClientRect();
      const row = filterRowRef.current?.getBoundingClientRect();
      const trigger = document.getElementById(triggerId(group))?.getBoundingClientRect();
      if (!root || !row || !trigger) {
        return;
      }

      const width = Math.min(320, root.width);
      const left = Math.min(Math.max(0, trigger.left - root.left), root.width - width);
      setPosition({ left, top: row.bottom - root.top });
    },
    [triggerId],
  );

  function openFilter(group: FilterGroup) {
    if (openGroup === group) {
      setOpenGroup(null);
      return;
    }
    positionPopover(group);
    setOpenGroup(group);
  }

  const closeFilter = useCallback(
    (restoreFocus = true) => {
      if (restoreFocus && openGroup) {
        document.getElementById(triggerId(openGroup))?.focus();
      }
      setOpenGroup(null);
    },
    [openGroup, triggerId],
  );

  useEffect(() => {
    if (!openGroup) {
      return;
    }

    const firstField = popoverRef.current?.querySelector<HTMLElement>(
      'select, input:not([type="hidden"]), button:not([disabled])',
    );
    firstField?.focus();
  }, [openGroup]);

  useEffect(() => {
    if (!openGroup) {
      return;
    }
    const activeGroup = openGroup;

    function onPointerDown(event: PointerEvent) {
      if (!barRef.current?.contains(event.target as Node)) {
        event.preventDefault();
        closeFilter();
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeFilter();
      }
    }

    function onResize() {
      positionPopover(activeGroup);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [closeFilter, openGroup, positionPopover]);

  const popoverStyle = {
    "--filter-popover-left": `${position.left}px`,
    "--filter-popover-top": `${position.top}px`,
  } as CSSProperties & Record<"--filter-popover-left" | "--filter-popover-top", string>;

  return (
    <div
      ref={barRef}
      className="relative rounded-[22px] border border-border/70 bg-surface-raised shadow-card"
    >
      <div className="flex flex-wrap items-center">
        <span
          aria-live="polite"
          className="px-[18px] py-3 font-display text-[20px] leading-none max-[639px]:w-full"
        >
          {total} {total === 1 ? "job" : "jobs"}
        </span>
        <div
          ref={filterRowRef}
          className="flex min-w-0 items-center max-[639px]:grid max-[639px]:w-full max-[639px]:grid-cols-2 max-[639px]:border-t max-[639px]:border-border"
        >
          {groups.map((group) => {
            const count = countForGroup(group.id, values);
            const controls = `${barId}-${group.id}-popover`;

            return (
              <div
                key={group.id}
                className="shrink-0 border-l border-border max-[639px]:min-w-0 max-[639px]:border-l-0 max-[639px]:border-t max-[639px]:[&:nth-child(-n+2)]:border-t-0 max-[639px]:odd:border-r max-[639px]:last:odd:col-span-2 max-[639px]:last:odd:border-r-0"
              >
                <FilterButton
                  id={triggerId(group.id)}
                  controls={controls}
                  label={group.label}
                  count={count || undefined}
                  expanded={openGroup === group.id}
                  bordered={false}
                  onClick={() => openFilter(group.id)}
                  className="max-[639px]:w-full max-[639px]:justify-between max-[639px]:rounded-none"
                />
              </div>
            );
          })}
        </div>
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-wrap items-center gap-2 px-[18px] py-2",
            entries.length === 0 && "max-[639px]:hidden",
            "max-[639px]:basis-full max-[639px]:border-t max-[639px]:border-border",
          )}
        >
          {entries.map((entry) => (
            <Chip
              key={entry.key}
              variant={accommodationKeys.has(entry.key) ? "stay" : "selected"}
              onRemove={() => onChange({ ...values, ...entry.clear })}
              compact
            >
              {entry.label}
            </Chip>
          ))}
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="py-2 text-[11px] font-semibold tracking-[.1em] underline underline-offset-4"
            >
              CLEAR ALL
            </button>
          )}
        </div>
      </div>
      {openGroup && popoverId && (
        <div
          className={cn(
            "absolute left-[var(--filter-popover-left)] top-[var(--filter-popover-top)] z-30",
            "max-[639px]:left-0 max-[639px]:right-0 max-[639px]:w-full",
          )}
          style={popoverStyle}
        >
          <FilterPopover
            group={openGroup}
            values={values}
            onChange={onChange}
            onClear={() => onChange({ ...values, ...groupClearValues[openGroup] })}
            onDone={() => closeFilter()}
            popoverId={popoverId}
            popoverRef={popoverRef}
          />
        </div>
      )}
    </div>
  );
}
