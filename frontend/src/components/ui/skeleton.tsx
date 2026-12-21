"use client";

import { cn } from "./cn";

/** Use to preserve layout while content is loading. */
export function Skeleton({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[14px]",
        tone === "dark" ? "bg-[#2A2A2D]" : "bg-surface-sunken",
        className,
      )}
      aria-hidden="true"
    />
  );
}
