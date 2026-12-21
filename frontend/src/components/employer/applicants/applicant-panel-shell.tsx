"use client";

import type { ReactNode } from "react";

import { X } from "lucide-react";

import { useDialog } from "@/hooks/use-dialog";
import { cn } from "@/components/ui/cn";

type ApplicantPanelShellProps = {
  /** Describes the dialog for assistive technology. */
  label: string;
  /** Closes the panel from the scrim, the close button, or Escape. */
  onClose: () => void;
  /** Releases Escape and focus trapping while a smaller dialog is open. */
  isSuspended?: boolean;
  /** Holds the scrollable applicant details. */
  children: ReactNode;
  /** Holds the status actions outside the scrolling area. */
  footer?: ReactNode;
};

/** Traps focus in a side panel on desktop and a bottom sheet on phones. */
export function ApplicantPanelShell({
  label,
  onClose,
  isSuspended = false,
  children,
  footer,
}: ApplicantPanelShellProps) {
  const panelRef = useDialog({ open: !isSuspended, onClose });

  return (
    <>
      <button
        type="button"
        aria-label="Close applicant"
        className="fixed inset-0 z-40 cursor-default bg-scrim backdrop-in"
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={
          "slide-in fixed inset-x-0 bottom-0 z-40 flex max-h-[90dvh] flex-col overflow-hidden " +
          "rounded-t-panel bg-white shadow-panel outline-none sm:inset-y-5 sm:left-auto " +
          "sm:right-5 sm:max-h-none sm:w-[min(520px,calc(100%-40px))] sm:rounded-panel"
        }
      >
        <button
          type="button"
          aria-label="Close applicant"
          className={cn(
            "absolute right-4 top-4 z-10 grid size-10 place-items-center",
            "rounded-full bg-white text-ink",
          )}
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
        <div
          aria-hidden="true"
          className={cn(
            "absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full",
            "bg-border sm:hidden",
          )}
        />
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-border px-6 py-3.5">{footer}</div>}
      </aside>
    </>
  );
}
