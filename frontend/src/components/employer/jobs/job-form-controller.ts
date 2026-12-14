import type { RefObject } from "react";

import type { UseFormReturn } from "react-hook-form";

import type { JobFormValues } from "./job-form-values";

export type JobFormToast = {
  /** Shows the latest save or submit outcome. */
  message: string;
  /** Uses the error tone for a failed service call. */
  tone: "status" | "error";
};

export type UseJobFormOptions = {
  /** Prefills values from a saved draft or an empty new job. */
  initialValues: JobFormValues;
  /** Updates this job instead of creating one when present. */
  vacancyId?: string;
};

export type JobFormController = {
  /** Supplies the form to the field components and provider. */
  form: UseFormReturn<JobFormValues>;
  /** Holds the latest values for the preview and review. */
  values: JobFormValues;
  /** Keeps preview activation on the current form page. */
  previewHref: string;
  /** Reuses the saved job identity for an edit preview. */
  previewVacancyId?: string;
  /** Tracks the active step from zero to three. */
  stepIndex: number;
  /** Disables actions while a draft save runs. */
  isSaving: boolean;
  /** Disables actions while the job is submitted. */
  isSubmitting: boolean;
  /** Shows the latest save or submit outcome. */
  toast: JobFormToast | null;
  /** Receives focus when the active step changes. */
  headingRef: RefObject<HTMLHeadingElement | null>;
  /** Holds the blocked destination while the leave dialog is open. */
  pendingHref: string | null;
  /** Saves the current values as a draft. */
  onSaveDraft: () => void;
  /** Moves back a step, or leaves from the first step. */
  onBack: () => void;
  /** Validates the current step and advances when it passes. */
  onNext: () => void;
  /** Saves and submits the job for admin review. */
  onSubmit: () => void;
  /** Returns to a step listed in the review summary. */
  onEditStep: (stepIndex: number) => void;
  /** Confirms a held navigation and leaves the form. */
  onConfirmLeave: () => void;
  /** Cancels a held navigation and keeps editing. */
  onCancelLeave: () => void;
  /** Hides the save or submit toast. */
  onDismissToast: () => void;
};
