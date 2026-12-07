"use client";

/** Use to show progress through a dated, ordered workflow. */
export function Stepper({
  steps,
  current,
}: {
  steps: Array<{ label: string; date?: string }>;
  current: number;
}) {
  return (
    <ol className="grid gap-4 sm:grid-flow-col sm:auto-cols-fr">
      {steps.map((step, index) => {
        const number = index + 1;
        const state = number < current ? "done" : number === current ? "current" : "later";

        return (
          <li key={`${step.label}-${index}`} className="grid content-start gap-2">
            <span
              aria-hidden="true"
              className={`h-1 w-full ${
                state === "done" ? "bg-ink" : state === "current" ? "bg-accent" : "bg-border"
              }`}
            />
            <span
              aria-current={state === "current" ? "step" : undefined}
              className={`label-caps text-[11px] font-bold ${
                state === "later" ? "text-muted" : "text-ink"
              }`}
            >
              {step.label}
            </span>
            {step.date && <span className="text-xs text-muted">{step.date}</span>}
          </li>
        );
      })}
    </ol>
  );
}
