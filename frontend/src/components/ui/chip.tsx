"use client";

import type { ReactNode } from "react";

export function Chip({ children }: { children: ReactNode }) { return <span className="inline-flex rounded-full border border-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[.18em] text-secondary">{children}</span>; }
