"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) { if (!open) return null; return <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title}><div className="w-full max-w-lg rounded-xl border border-border bg-surface p-5"><div className="flex items-center justify-between"><h2 className="text-xl">{title}</h2><button aria-label="Close dialog" onClick={onClose}><X /></button></div><div className="mt-4">{children}</div></div></div>; }
