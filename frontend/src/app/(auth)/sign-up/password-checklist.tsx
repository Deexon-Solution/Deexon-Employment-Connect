"use client";

import { Check, Circle } from "lucide-react";

const rules = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "One uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "One lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "One number", test: (value: string) => /\d/.test(value) },
];

export function PasswordChecklist({ value }: { value: string }) {
  return (
    <ul className="grid gap-1.5 text-[13px]" aria-label="Password requirements">
      {rules.map((rule) => {
        const met = rule.test(value);
        return (
          <li
            key={rule.label}
            className={
              met ? "flex items-center gap-2 text-ink" : "flex items-center gap-2 text-muted"
            }
          >
            {met ? (
              <Check className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Circle className="size-2.5 shrink-0" aria-hidden="true" />
            )}
            <span>{rule.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
