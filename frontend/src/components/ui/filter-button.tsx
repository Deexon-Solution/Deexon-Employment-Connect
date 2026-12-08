"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

import { cn } from "./cn";

/** Use to open a filter control and show its active selection count. */
export function FilterButton({
  id,
  controls,
  label,
  count,
  expanded = false,
  bordered = true,
  onClick,
  className,
}: {
  id?: string;
  controls?: string;
  label: string;
  count?: number;
  expanded?: boolean;
  bordered?: boolean;
  onClick: () => void;
  className?: string;
}) {
  const Icon = expanded ? ChevronUp : ChevronDown;

  return (
    <button
      type="button"
      id={id}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[46px] items-center gap-2 px-4 py-[14px] font-body",
        "!text-[11px] !font-semibold !tracking-[.12em] uppercase",
        count !== undefined || expanded
          ? "bg-ink text-white"
          : bordered
            ? "border border-ink text-ink"
            : "text-ink",
        className,
      )}
    >
      <span>{count !== undefined ? `${label} · ${count}` : label}</span>
      <Icon className="size-3" aria-hidden="true" />
    </button>
  );
}
