"use client";

import { cn } from "./cn";

/** Use to introduce a clearly numbered section in a page or editorial sequence. */
export function SectionLabel({
  index,
  label,
  tone = "light",
}: {
  index?: string;
  label: string;
  tone?: "light" | "dark";
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3.5 label-caps font-bold",
        tone === "dark" ? "text-on-dark" : "text-ink",
      )}
    >
      {index && <span>{index}</span>}
      <span
        aria-hidden="true"
        className={cn("h-px w-14 shrink-0", tone === "dark" ? "bg-line-dark" : "bg-ink")}
      />
      <span>{label}</span>
    </div>
  );
}
