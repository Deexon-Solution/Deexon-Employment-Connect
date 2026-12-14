"use client";

import { Stepper } from "@/components/ui";
import { cn } from "@/components/ui/cn";

import { JOB_FORM_STEPS } from "./job-form-values";

type JobStepperProps = {
  /** Marks the active step with a one-based step number. */
  currentStep: number;
};

/** Shows labelled steps on wider screens and a compact bar on phones. */
export function JobStepper({ currentStep }: JobStepperProps) {
  const activeStep = JOB_FORM_STEPS[currentStep - 1] ?? JOB_FORM_STEPS[0];
  return (
    <>
      <div className="sm:hidden">
        <p className="label-caps text-[11px] font-bold">
          Step {currentStep} of {JOB_FORM_STEPS.length} · {activeStep.label}
        </p>
        <div aria-hidden="true" className="mt-3 flex gap-1">
          {JOB_FORM_STEPS.map((step, index) => {
            const number = index + 1;
            return (
              <span
                key={step.label}
                className={cn(
                  "h-1 flex-1",
                  number < currentStep
                    ? "bg-ink"
                    : number === currentStep
                      ? "bg-accent"
                      : "bg-border",
                )}
              />
            );
          })}
        </div>
      </div>
      <div className="hidden sm:block">
        <Stepper steps={JOB_FORM_STEPS} current={currentStep} />
      </div>
    </>
  );
}
