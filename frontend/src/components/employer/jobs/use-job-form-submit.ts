"use client";

import { useState } from "react";

import type { UseFormReturn } from "react-hook-form";

import { createVacancy, submitVacancy, updateVacancy } from "@/services/employer/vacancies";

import type { JobFormToast } from "./job-form-controller";
import { toVacancyDraftInput } from "./job-form-values";
import type { JobFormValues } from "./job-form-values";

type UseJobFormSubmitOptions = {
  /** Reads and resets the form that owns the draft values. */
  form: UseFormReturn<JobFormValues>;
  /** Updates this job instead of creating one when present. */
  vacancyId?: string;
  /** Reports the latest save or submit outcome. */
  setToast: (toast: JobFormToast | null) => void;
};

/** Reads a readable message from an unknown service failure. */
function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

/** Saves drafts and submits the job for admin review. */
export function useJobFormSubmit({ form, vacancyId, setToast }: UseJobFormSubmitOptions) {
  const [currentVacancyId, setCurrentVacancyId] = useState(vacancyId);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** Saves current values as a draft, creating the job when needed. */
  async function persistDraft() {
    const input = toVacancyDraftInput(form.getValues());
    if (currentVacancyId) {
      return updateVacancy(currentVacancyId, input);
    }
    return createVacancy(input);
  }

  /** Saves an incomplete draft without leaving the current step. */
  async function saveDraft() {
    setIsSaving(true);
    try {
      const saved = await persistDraft();
      setCurrentVacancyId(saved.id);
      form.reset(form.getValues());
      setToast({ message: "Draft saved.", tone: "status" });
    } catch (error) {
      setToast({
        message: getErrorMessage(error, "Could not save this draft."),
        tone: "error",
      });
    } finally {
      setIsSaving(false);
    }
  }

  /** Saves then submits the job, returning its id when the service accepts it. */
  async function submitJob() {
    setIsSubmitting(true);
    try {
      const saved = await persistDraft();
      setCurrentVacancyId(saved.id);
      const submitted = await submitVacancy(saved.id);
      return submitted.id;
    } catch (error) {
      setToast({
        message: getErrorMessage(error, "Could not submit this job."),
        tone: "error",
      });
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    currentVacancyId,
    isSaving,
    isSubmitting,
    saveDraft,
    submitJob,
  };
}
