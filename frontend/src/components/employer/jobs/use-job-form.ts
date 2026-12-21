"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useForm, useFormState, useWatch } from "react-hook-form";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";

import type { JobFormController, JobFormToast, UseJobFormOptions } from "./job-form-controller";
import { applyJobFormErrors, findFirstErrorStep, validateJobStep } from "./job-form-validation";
import { JOB_FORM_STEPS } from "./job-form-values";
import type { JobFormValues } from "./job-form-values";
import { mergeWatchedValues } from "./job-form-watch";
import { useJobFormSubmit } from "./use-job-form-submit";
import { useUnsavedChangesGuard } from "./use-unsaved-changes-guard";

/** Runs the four-step job form with drafts and guarded navigation. */
export function useJobForm({ initialValues, vacancyId }: UseJobFormOptions): JobFormController {
  const router = useRouter();
  const pathname = usePathname() ?? EMPLOYER_ROUTES.newJob;
  const form = useForm<JobFormValues>({
    defaultValues: initialValues,
    mode: "onSubmit",
    reValidateMode: "onChange",
    shouldFocusError: false,
  });
  const watchedValues = useWatch({ control: form.control });
  const values = mergeWatchedValues(initialValues, watchedValues);
  const { isDirty } = useFormState({ control: form.control });
  const [stepIndex, setStepIndex] = useState(0);
  const [toast, setToast] = useState<JobFormToast | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const didMountRef = useRef(false);
  const fallbackHref = vacancyId
    ? `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancyId)}`
    : EMPLOYER_ROUTES.jobs;
  const guard = useUnsavedChangesGuard({ isDirty, fallbackHref });
  const submission = useJobFormSubmit({ form, vacancyId, setToast });

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    headingRef.current?.focus();
  }, [stepIndex]);

  /** Validates the active step and advances when its answers pass. */
  function handleNext() {
    if (applyJobFormErrors(form, validateJobStep(stepIndex, form.getValues()))) {
      return;
    }
    setStepIndex(stepIndex + 1);
  }

  /** Moves back a step, or asks before leaving from the first step. */
  function handleBack() {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1);
      return;
    }
    if (guard.requestLeave(EMPLOYER_ROUTES.jobs)) {
      router.push(EMPLOYER_ROUTES.jobs);
    }
  }

  /** Saves then submits the job for admin review when complete. */
  async function handleSubmitJob() {
    const stepErrors = validateJobStep(JOB_FORM_STEPS.length - 1, form.getValues());
    if (applyJobFormErrors(form, stepErrors)) {
      setStepIndex(findFirstErrorStep(stepErrors));
      return;
    }
    const submittedId = await submission.submitJob();
    if (!submittedId) {
      return;
    }
    guard.allowLeave();
    form.reset(form.getValues());
    router.push(`${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(submittedId)}?submitted=1`);
  }

  /** Leaves the form after the employer confirms discarding changes. */
  function handleConfirmLeave() {
    const href = guard.confirmLeave();
    if (href) {
      router.push(href);
    }
  }

  return {
    form,
    values,
    previewHref: pathname,
    previewVacancyId: submission.currentVacancyId,
    stepIndex,
    isSaving: submission.isSaving,
    isSubmitting: submission.isSubmitting,
    toast,
    headingRef,
    pendingHref: guard.pendingHref,
    onSaveDraft: () => void submission.saveDraft(),
    onBack: handleBack,
    onNext: handleNext,
    onSubmit: () => void handleSubmitJob(),
    onEditStep: setStepIndex,
    onConfirmLeave: handleConfirmLeave,
    onCancelLeave: guard.cancelLeave,
    onDismissToast: () => setToast(null),
  };
}
