"use client";

import type { ReactNode } from "react";

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) { return <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center"><p className="text-base font-semibold">{title}</p>{action}</div>; }
