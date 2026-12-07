"use client";

import { useId } from "react";

import { cn } from "./cn";

type RadioGroupProps = {
  options: Array<{ value: string; label: string }>;
  value?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-labelledby"?: string;
};

/** Use when exactly one option can be selected from a short visible list. */
export function RadioGroup({
  options,
  value,
  onChange,
  name,
  id,
  disabled,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-labelledby": labelledBy,
}: RadioGroupProps) {
  const generatedName = useId();
  const groupName = name ?? generatedName;

  return (
    <div
      id={id}
      role="radiogroup"
      aria-describedby={describedBy}
      aria-invalid={invalid}
      aria-labelledby={labelledBy}
      className="grid gap-3"
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex min-h-11 items-center gap-3 text-[15px] text-ink"
        >
          <input
            type="radio"
            name={groupName}
            value={option.value}
            checked={value === option.value}
            disabled={disabled}
            onChange={() => onChange?.(option.value)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={cn(
              "grid size-[18px] shrink-0 place-items-center rounded-full border",
              "border-ink bg-surface",
              "peer-focus-visible:outline-2 peer-focus-visible:outline-focus-ring",
              "peer-focus-visible:outline-offset-3 peer-checked:border-ink",
              "peer-disabled:border-border peer-disabled:bg-surface-sunken",
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-1 top-1/2 size-2.5 -translate-y-1/2",
              "scale-0 rounded-full bg-ink peer-checked:scale-100",
            )}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}
