"use client";

import { Button } from "@/components/ui";
import { cn } from "@/components/ui/cn";

import type { ApplicantActionKind, ApplicantActionPlan } from "./applicant-actions";

type ApplicantPanelFooterProps = {
  /** Chooses the buttons for the current application status. */
  plan: ApplicantActionPlan;
  /** Disables the buttons while a move is saving. */
  isMoving: boolean;
  /** Runs a direct move or opens the matching dialog. */
  onAction: (kind: ApplicantActionKind) => void;
  /** Opens the not-selected confirmation. */
  onReject: () => void;
};

/** Pins the next application steps to the bottom of the applicant panel. */
export function ApplicantPanelFooter({
  plan,
  isMoving,
  onAction,
  onReject,
}: ApplicantPanelFooterProps) {
  const { primary, secondary } = plan;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {plan.canReject && (
        <button
          type="button"
          disabled={isMoving}
          className={cn(
            "min-h-11 text-[12px] font-semibold tracking-[.12em]",
            "text-danger disabled:text-muted",
          )}
          onClick={onReject}
        >
          NOT SELECTED
        </button>
      )}
      {plan.note && <p className="text-sm text-secondary">{plan.note}</p>}
      {(primary || secondary) && (
        <div className="ml-auto flex flex-wrap gap-2.5 max-sm:w-full">
          {secondary && (
            <Button
              variant="pill-outline"
              disabled={isMoving}
              className="max-sm:flex-1"
              onClick={() => onAction(secondary.kind)}
            >
              {secondary.label}
            </Button>
          )}
          {primary && (
            <Button
              variant="pill"
              loading={isMoving}
              className="max-sm:flex-1"
              onClick={() => onAction(primary.kind)}
            >
              {primary.label}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
