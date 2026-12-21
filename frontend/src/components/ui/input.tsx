"use client";

import type { InputHTMLAttributes } from "react";
import { cn } from "./cn";

/** Use for a single-line text, email, number, or date value in a form. */
export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-[50px] w-full rounded-[14px] border border-border bg-surface-raised hover:border-[#bdb4a6] focus:border-ink px-3.5",
        "text-[15px] text-ink placeholder:text-muted",
        "focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-0",
        "focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ink",
        "aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-inset",
        "aria-invalid:ring-danger",
        "disabled:border-border disabled:bg-surface-sunken disabled:text-[#4A4A4E]",
        "disabled:placeholder:text-muted",
        className,
      )}
      {...props}
    />
  );
}
