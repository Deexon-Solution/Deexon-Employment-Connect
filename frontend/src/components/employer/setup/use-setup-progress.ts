"use client";

import { useEffect, useRef, useState } from "react";

import type { FieldErrors, UseFormReturn } from "react-hook-form";

import type { BusinessSetupInput } from "@/types";

import { SETUP_FIELDS, SETUP_STEPS, type SetupStep } from "./setup-steps";

/** Moves focus with the step and validates the visible fields before advancing. */
export function useSetupProgress(form: UseFormReturn<BusinessSetupInput>, start: SetupStep) {
  const [step, setStep] = useState(start);
  const [attempt, setAttempt] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  const stepIndex = SETUP_STEPS.indexOf(step);

  useEffect(() => {
    if (previousStep.current !== step && attempt === 0) {
      headingRef.current?.focus();
    }
    previousStep.current = step;
  }, [attempt, step]);

  /** Returns to the previous step without discarding the current fields. */
  function handleBack() {
    if (stepIndex > 0) {
      setAttempt(0);
      setStep(SETUP_STEPS[stepIndex - 1]);
    }
  }

  /** Shows the summary at the current step or jumps back to a step with errors. */
  function handleInvalidStep(next: SetupStep) {
    setStep(next);
    setAttempt((previous) => previous + 1);
  }

  /** Keeps keyboard and pointer submissions on the step until its fields are valid. */
  async function handleNext() {
    if (step === "documents") {
      return;
    }
    if (await form.trigger(SETUP_FIELDS[step])) {
      setAttempt(0);
      setStep(SETUP_STEPS[stepIndex + 1]);
    } else {
      handleInvalidStep(step);
    }
  }

  /** Reopens an earlier step if full validation finds a field that needs attention. */
  function handleInvalidForm(errors: FieldErrors<BusinessSetupInput>) {
    const isBusinessInvalid = SETUP_FIELDS.business.some((field) => Boolean(errors[field]));
    handleInvalidStep(isBusinessInvalid ? "business" : "contact");
  }

  return {
    step,
    stepIndex,
    attempt,
    headingRef,
    handleBack,
    handleNext,
    handleInvalidStep,
    handleInvalidForm,
  };
}
