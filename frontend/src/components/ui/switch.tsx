"use client";

import { cn } from "./cn";

type SwitchProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
};

/** Use for an immediate setting that can be turned on or off. */
export function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  return (
    <div className="flex min-h-11 items-center gap-3 text-[15px] text-ink">
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "grid size-11 shrink-0 place-items-center",
          "disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "relative h-6 w-11 rounded-full border",
            checked ? "border-border bg-ink" : "border-border bg-surface",
          )}
        >
          <span
            className={cn(
              "absolute left-0.5 top-0.5 size-[18px] rounded-full transition-transform",
              checked ? "translate-x-5 bg-accent" : "translate-x-0 bg-muted",
            )}
          />
        </span>
      </button>
      <span>{label}</span>
    </div>
  );
}
