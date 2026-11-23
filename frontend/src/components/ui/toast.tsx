"use client";

export function Toast({ message }: { message?: string }) { return message ? <div className="fixed bottom-4 right-4 z-50 rounded-lg bg-surface-raised px-4 py-3 text-sm shadow-lg" role="status" aria-live="polite">{message}</div> : null; }
