"use client";

import { useId } from "react";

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
        <label key={option.value} className="flex items-center gap-3 text-sm">
          <input
            type="radio"
            name={groupName}
            value={option.value}
            checked={value === option.value}
            disabled={disabled}
            onChange={() => onChange?.(option.value)}
            className="size-4 accent-accent"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
