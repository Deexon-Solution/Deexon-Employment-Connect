"use client";

import { useState } from "react";
import type { ChangeEvent, TextareaHTMLAttributes } from "react";

import { cn } from "./cn";

/** Use for longer freeform answers, with an optional character count. */
export function Textarea({
  className,
  showCount = false,
  value,
  defaultValue,
  maxLength,
  onChange,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { showCount?: boolean }) {
  const [uncontrolledValue, setUncontrolledValue] = useState(String(defaultValue ?? ""));
  const currentLength = String(value ?? uncontrolledValue).length;

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setUncontrolledValue(event.currentTarget.value);
    onChange?.(event);
  }

  return (
    <div className="grid gap-1">
      <textarea
        className={cn(
          "min-h-28 w-full rounded-[14px] border border-border bg-surface-raised hover:border-[#bdb4a6] focus:border-ink px-3.5 py-3",
          "text-[15px] text-ink placeholder:text-muted",
          "focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-0",
          "focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ink",
          "aria-invalid:border-danger aria-invalid:ring-1 aria-invalid:ring-inset",
          "aria-invalid:ring-danger",
          "disabled:border-border disabled:bg-surface-sunken disabled:text-[#4A4A4E]",
          "disabled:placeholder:text-muted",
          className,
        )}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={showCount ? handleChange : onChange}
        {...props}
      />
      {showCount && (
        <p className="text-right text-xs text-muted">
          {currentLength}
          {maxLength !== undefined && ` / ${maxLength}`}
        </p>
      )}
    </div>
  );
}
