"use client";

import type { SelectHTMLAttributes } from "react";
import { cn } from "./cn";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-base text-foreground",
        className,
      )}
      {...props}
    />
  );
}
