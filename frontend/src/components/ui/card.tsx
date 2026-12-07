"use client";

import type { ReactNode } from "react";
import { cn } from "./cn";

/** Use to group related content in a distinct surface. */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn("rounded-xl border border-border bg-surface p-5 shadow-card", className)}
    >
      {children}
    </section>
  );
}
