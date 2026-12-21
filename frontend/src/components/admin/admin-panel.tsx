"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

import { X } from "lucide-react";

import { useDialog } from "@/hooks/use-dialog";
import { cn } from "@/components/ui/cn";

/** Renders a detail panel that is a side panel on larger screens and a bottom sheet on phones. */
export function AdminPanel({
  title,
  closeLabel,
  onClose,
  children,
  footer,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const titleId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [isEntered, setIsEntered] = useState(false);
  const panelRef = useDialog({ open: true, onClose, initialFocusRef: bodyRef });

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setIsEntered(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label={closeLabel}
        className="fixed inset-0 z-40 cursor-default bg-scrim backdrop-in"
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex max-h-[90dvh] flex-col overflow-hidden " +
            "rounded-t-panel bg-white shadow-panel outline-none",
          "sm:inset-y-5 sm:left-auto sm:right-5 sm:max-h-none sm:rounded-panel " +
            "sm:w-[min(520px,calc(100%-40px))]",
          "motion-safe:transition-transform motion-safe:duration-200",
          isEntered ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-x-full",
        )}
      >
        <div
          aria-hidden="true"
          className={
            "absolute left-1/2 top-2 z-10 h-1 w-10 -translate-x-1/2 rounded-full " +
            "bg-border sm:hidden"
          }
        />
        <div className="flex shrink-0 items-start justify-between gap-3 px-6 pb-2 pt-5 max-sm:px-4">
          <h2 id={titleId} className="font-display text-[28px] leading-tight">
            {title}
          </h2>
          <button
            type="button"
            aria-label={closeLabel}
            className="grid size-11 shrink-0 place-items-center rounded-full"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div
          ref={bodyRef}
          tabIndex={-1}
          className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 outline-none max-sm:px-4"
        >
          {children}
        </div>
        {footer && (
          <footer className="shrink-0 border-t border-surface-sunken px-6 py-4 max-sm:px-4">
            {footer}
          </footer>
        )}
      </aside>
    </>
  );
}

/** Renders one labelled value pair inside an admin detail panel. */
export function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <span className="label-caps text-[11px] text-muted">{label}</span>
      <span className="break-words text-sm font-semibold text-ink">{value || "—"}</span>
    </div>
  );
}
