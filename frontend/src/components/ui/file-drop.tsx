"use client";

import type { ChangeEvent } from "react";

import { Check, Upload, X } from "lucide-react";

import { cn } from "./cn";

type FileDropProps = {
  label: string;
  hint: string;
  accept?: string;
  onFile: (file: File) => void;
  disabled?: boolean;
};

/** Use to let a user choose a file for an existing upload workflow. */
export function FileDrop({ label, hint, accept, onFile, disabled = false }: FileDropProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (file) {
      onFile(file);
    }
  }

  return (
    <label
      className={cn(
        "relative flex min-h-20 items-center gap-4 border border-dashed border-border",
        "rounded-[18px] bg-surface p-[18px]",
        disabled && "cursor-not-allowed border-border bg-surface-sunken text-muted",
      )}
    >
      <input
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={handleChange}
        className={cn(
          "absolute inset-0 z-10 size-full opacity-0",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      />
      <Upload
        className={cn("size-[18px] shrink-0", disabled ? "text-muted" : "text-ink")}
        aria-hidden="true"
      />
      <span className="grid gap-1">
        <span className={cn("text-sm font-semibold", disabled ? "text-muted" : "text-ink")}>
          {label}
        </span>
        <span className="text-xs text-muted">{hint}</span>
      </span>
    </label>
  );
}

function formatFileSize(size: number | string) {
  if (typeof size === "string") {
    return size;
  }

  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = size;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const formattedValue = unitIndex === 0 ? String(value) : String(Number(value.toFixed(1)));
  return `${formattedValue} ${units[unitIndex]}`;
}

/** Use after a file has been accepted and needs a removable selection. */
export function UploadedFile({
  name,
  size,
  onRemove,
}: {
  name: string;
  size: number | string;
  onRemove: () => void;
}) {
  return (
    <div className="flex min-h-14 items-center gap-3 rounded-[14px] border border-border bg-white px-3 py-2">
      <Check className="size-4 shrink-0 text-success" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{name}</p>
        <p className="text-xs text-muted">{formatFileSize(size)}</p>
      </div>
      <button
        type="button"
        aria-label="Remove file"
        onClick={onRemove}
        className="grid size-11 shrink-0 place-items-center text-ink"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
