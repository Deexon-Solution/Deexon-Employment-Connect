"use client";

import { cn } from "./cn";

export function Tabs({ tabs, active, onChange }: { tabs: Array<{ id: string; label: string }>; active: string; onChange: (id: string) => void }) { return <div role="tablist" className="flex gap-5 border-b border-border">{tabs.map((tab) => <button key={tab.id} role="tab" aria-selected={active === tab.id} onClick={() => onChange(tab.id)} className={cn("border-b-2 px-1 py-3 text-sm", active === tab.id ? "border-accent text-foreground" : "border-transparent text-muted")}>{tab.label}</button>)}</div>; }
