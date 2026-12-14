"use client";

import Link from "next/link";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { Button } from "@/components/ui";

type JobFormActionsProps = {
  /** Shows Next before the review step and Submit on it. */
  stepIndex: number;
  /** Disables draft saving while a save request runs. */
  isSaving: boolean;
  /** Shows progress and blocks actions while submitting. */
  isSubmitting: boolean;
  /** Enables submit only for a verified business. */
  isVerified: boolean;
  /** Saves the current values as a draft at any step. */
  onSaveDraft: () => void;
  /** Moves back a step, or leaves the form from the first step. */
  onBack: () => void;
  /** Validates the current step and advances when it passes. */
  onNext: () => void;
  /** Saves and submits the job for admin review. */
  onSubmit: () => void;
};

const ACTIONS_ROW_CLASS_NAME =
  "flex flex-col gap-3 border-t border-border pt-[22px] " +
  "sm:flex-row sm:items-center sm:justify-between";

/** Places draft saving and step navigation below the job form. */
export function JobFormActions({
  stepIndex,
  isSaving,
  isSubmitting,
  isVerified,
  onSaveDraft,
  onBack,
  onNext,
  onSubmit,
}: JobFormActionsProps) {
  const isReviewStep = stepIndex === 3;
  return (
    <div className="grid gap-3">
      <div className={ACTIONS_ROW_CLASS_NAME}>
        <Button
          type="button"
          variant="ghost"
          className="underline underline-offset-[5px]"
          onClick={onSaveDraft}
          disabled={isSubmitting}
          loading={isSaving}
        >
          SAVE DRAFT
        </Button>
        <div className="grid w-full gap-3 sm:flex sm:w-auto">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isSaving || isSubmitting}
          >
            BACK
          </Button>
          {isReviewStep ? (
            <Button
              type="button"
              onClick={onSubmit}
              disabled={isSaving || !isVerified}
              loading={isSubmitting}
            >
              SUBMIT FOR REVIEW
            </Button>
          ) : (
            <Button type="button" onClick={onNext} disabled={isSaving}>
              NEXT
            </Button>
          )}
        </div>
      </div>
      {isReviewStep && !isVerified && (
        <div className="grid gap-1 sm:justify-self-end">
          <p className="text-sm text-secondary">
            Your business must be verified before you can submit a job for review.
          </p>
          <Link
            href={EMPLOYER_ROUTES.setup}
            prefetch={false}
            className="text-sm font-semibold underline underline-offset-2"
          >
            Check your verification status
          </Link>
        </div>
      )}
    </div>
  );
}
