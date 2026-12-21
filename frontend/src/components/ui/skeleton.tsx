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
        "rounded-[14px]",
        tone === "dark" ? "animate-pulse bg-[#2A2A2D]" : "shimmer",
        className,
      )}
      aria-hidden="true"
    />
  );
}
