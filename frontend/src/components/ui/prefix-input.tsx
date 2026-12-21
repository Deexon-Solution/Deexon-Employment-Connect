"use client";

import type { InputHTMLAttributes } from "react";

import { cn } from "./cn";
import { Input } from "./input";

/** Use to collect a phone number with a fixed country or area prefix. */
export function PrefixInput({
  className,
  prefix = "+234",
  disabled,
  "aria-invalid": invalid,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { prefix?: string }) {
  const isInvalid = invalid === true || invalid === "true";

  return (
    <div
      className={cn(
        "flex h-[50px] w-full items-center border bg-surface",
        isInvalid ? "border-danger" : "border-border",
        disabled && "border-border bg-surface-sunken",
      )}
    >
      <span
        className={cn(
          "flex h-full shrink-0 items-center border-r border-border px-3.5",
          "text-[15px] text-ink",
        )}
      >
        {prefix}
      </span>
      <Input
        {...props}
        aria-invalid={invalid}
        disabled={disabled}
        className={cn("h-full min-h-0 flex-1 border-0 bg-transparent", className)}
      />
    </div>
  );
}
