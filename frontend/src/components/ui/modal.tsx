"use client";

import { useId, useRef } from "react";
import type { ReactNode } from "react";

import { X } from "lucide-react";

import { useDialog } from "@/hooks/use-dialog";

/**
 * Use to confirm a decision; present the safe choice first and use danger-solid
 * for destructive actions.
 */
export function Modal({
  open,
  title,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const panelRef = useDialog({ open, onClose, initialFocusRef: bodyRef });

  if (!open) {
    return null;
  }

  return (
    <div className="backdrop-in fixed inset-0 z-50 grid place-items-center bg-scrim p-4">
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
        className="panel-in relative w-full max-w-[460px] rounded-[28px] bg-white p-7 shadow-panel"
      >
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="font-display text-[30px] leading-tight">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            className="grid size-11 shrink-0 place-items-center rounded-full"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div ref={bodyRef} className="mt-4">
          {children}
          {footer && <div className="mt-6 flex justify-end gap-2.5">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
