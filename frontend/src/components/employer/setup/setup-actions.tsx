"use client";

import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui";

import type { SetupStep } from "./setup-steps";

const ADVANCE_LABELS = {
  business: "Next: Contact",
  contact: "Next: Documents",
  documents: "Submit for verification",
} satisfies Record<SetupStep, string>;

type SetupActionsProps = {
  /** Chooses the primary action and whether a back action is available. */
  step: SetupStep;
  /** Prevents navigation while the verification request is in progress. */
  isSubmitting: boolean;
  /** Returns to the previous setup step. */
  onBack: () => void;
  /** Saves unfinished fields and document selections in this tab. */
  onSave: () => void;
};

/** Places the draft action and step controls in the order used on desktop and phone. */
export function SetupActions({ step, isSubmitting, onBack, onSave }: SetupActionsProps) {
  return (
    <div
      className={
        "flex flex-col items-start gap-3 border-t border-border pt-[22px] " +
        "sm:flex-row sm:items-center sm:justify-between [&_button]:text-xs! " +
        "[&_button]:font-semibold!"
      }
    >
      <Button
        type="button"
        variant="ghost"
        className="underline underline-offset-[5px]"
        onClick={onSave}
        disabled={isSubmitting}
      >
        Save and finish later
      </Button>
      <div className={step === "business" ? "flex gap-3" : "grid w-full gap-3 sm:flex sm:w-auto"}>
        {step !== "business" && (
          <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
            Back
          </Button>
        )}
        <Button type="submit" loading={isSubmitting}>
          {ADVANCE_LABELS[step]}
          {step !== "documents" && <ArrowRight className="size-3.5" aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
