"use client";

import type { ReactNode } from "react";

/** Use for important safety guidance, especially the reminder never to pay to apply. */
export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="rounded-[18px] border-l-[3px] border-accent bg-surface px-4 py-3.5 text-sm">
      {children}
    </aside>
  );
}
