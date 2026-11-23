"use client";

import type { ReactNode } from "react";

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) { return <div className="grid gap-2"><label className="text-sm font-semibold text-foreground">{label}</label>{children}{error ? <p className="text-sm text-danger" role="alert">{error}</p> : hint ? <p className="text-sm text-muted">{hint}</p> : null}</div>; }
