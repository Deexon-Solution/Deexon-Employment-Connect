"use client";

import type { InputHTMLAttributes } from "react";
import { cn } from "./cn";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "min-h-11 w-full rounded-lg border border-border bg-surface px-3",
        "text-base text-foreground placeholder:text-muted",
        className,
      )}
      {...props}
    />
  );
}
