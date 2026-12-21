"use client";

import type { SelectHTMLAttributes } from "react";

import { ChevronDown } from "lucide-react";

import { cn } from "./cn";

/** Use to choose one option from a finite, predefined list. */
export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block w-full">
      <select
        className={cn(
          "h-[50px] w-full appearance-none rounded-[14px] border border-border bg-surface-raised hover:border-[#bdb4a6] focus:border-ink px-3.5 pr-10",
          "text-[15px] text-ink",
          "focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-0",
          "focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ink",
          "aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-inset",
          "aria-invalid:ring-danger",
          "disabled:border-border disabled:bg-surface-sunken disabled:text-[#4A4A4E]",
          className,
        )}
        {...props}
      />
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-ink"
        aria-hidden="true"
      />
    </span>
  );
}
