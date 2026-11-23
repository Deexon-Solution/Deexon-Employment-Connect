"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() { const { theme, setTheme } = useTheme(); return <label className="flex items-center gap-2 text-sm text-secondary"><Sun className="size-4" /><select aria-label="Theme" value={theme} onChange={(event) => setTheme(event.target.value)} className="rounded border border-border bg-surface px-2 py-1 text-sm"><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select><Moon className="size-4" /><Monitor className="hidden size-4 sm:block" /></label>; }
