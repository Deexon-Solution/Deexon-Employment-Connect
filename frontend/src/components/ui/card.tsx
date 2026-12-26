"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";

/** Use to group related content in a distinct surface. */
export function Card({
  className,
  children,
  tone = "light",
}: {
  className?: string;
  children: ReactNode;
  tone?: "light" | "dark";
}) {
  return (
    <section
      data-reveal=""
      className={cn(
        "rounded-[24px] border p-6 max-[639px]:p-4",
        tone === "dark"
          ? "border-transparent bg-card text-on-dark on-dark"
          : "border-border/70 bg-surface-raised shadow-card",
        className,
      )}
    >
      {children}
    </section>
  );
}
