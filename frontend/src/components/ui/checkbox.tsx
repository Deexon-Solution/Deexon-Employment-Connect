"use client";

import type { InputHTMLAttributes, ReactNode } from "react";

import { Check } from "lucide-react";

import { cn } from "./cn";

/** Use for an independent yes-or-no choice that can be combined with others. */
export function Checkbox({
  label,
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label?: ReactNode }) {
  return (
    <label className="relative flex min-h-11 items-center gap-3 text-[15px] text-ink">
      <input {...props} type="checkbox" className={cn("peer sr-only", className)} />
      <span
        aria-hidden="true"
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-[6px] border border-[#bdb4a6] bg-surface-raised",
          "peer-checked:border-ink peer-checked:bg-ink",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-focus-ring",
          "peer-focus-visible:outline-offset-3",
          "peer-disabled:border-border peer-disabled:bg-surface-sunken",
        )}
      />
      <Check
        className={cn(
          "pointer-events-none absolute left-[3px] top-1/2 size-3.5 -translate-y-1/2",
          "text-white opacity-0 peer-checked:opacity-100",
        )}
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </label>
  );
}
