"use client";

import { useId } from "react";
import type { ReactNode } from "react";

import { X } from "lucide-react";

import { useDialog } from "@/hooks/use-dialog";

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const titleId = useId();
  const panelRef = useDialog({ open, onClose });

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-scrim p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full max-w-lg rounded-xl border border-border bg-surface p-5"
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="text-xl">
            {title}
          </h2>
          <button type="button" aria-label="Close dialog" className="rounded p-2" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
