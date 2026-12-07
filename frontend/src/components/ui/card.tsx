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
      className={cn(
        "border p-6",
        tone === "dark"
          ? "border-0 bg-card text-on-dark on-dark"
          : "border-border bg-surface-raised",
        className,
      )}
    >
      {children}
    </section>
  );
}
