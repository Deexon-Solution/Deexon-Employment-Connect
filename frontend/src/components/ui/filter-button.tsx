"use client";

import { ChevronDown, ChevronUp } from "lucide-react";

/** Use to open a filter control and show its active selection count. */
export function FilterButton({
  label,
  count,
  expanded = false,
  onClick,
}: {
  label: string;
  count?: number;
  expanded?: boolean;
  onClick: () => void;
}) {
  const Icon = expanded ? ChevronUp : ChevronDown;

  return (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-2 px-4 label-caps ${
        count !== undefined || expanded ? "bg-ink text-white" : "border border-ink text-ink"
      }`}
    >
      <span>{count !== undefined ? `${label} · ${count}` : label}</span>
      <Icon className="size-3" aria-hidden="true" />
    </button>
  );
}
