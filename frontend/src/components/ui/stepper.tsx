"use client";

/** Use to show progress through a dated, ordered workflow. */
export function Stepper({
  steps,
  current,
  compactOnPhone = false,
}: {
  steps: Array<{ label: string; date?: string }>;
  current: number;
  /** On phones, show one progress bar and the current step instead of every step. */
  compactOnPhone?: boolean;
}) {
  const currentLabel = steps[current - 1]?.label ?? "";
  return (
    <>
      {compactOnPhone && (
        <div className="grid gap-2 sm:hidden" aria-hidden="true">
          <div className="flex gap-1">
            {steps.map((step, index) => (
              <span
                key={`${step.label}-${index}`}
                className={`h-1 flex-1 rounded-full ${
                  index + 1 < current ? "bg-ink" : index + 1 === current ? "bg-accent" : "bg-border"
                }`}
              />
            ))}
          </div>
          <p className="label-caps m-0 text-[11px] font-bold text-ink">
            <span className="text-muted">
              Step {current} of {steps.length} ·{" "}
            </span>
            {currentLabel}
          </p>
        </div>
      )}
      {stepList()}
    </>
  );

  function stepList() {
    return (
      <ol
        className={`grid gap-4 sm:grid-flow-col sm:auto-cols-fr ${compactOnPhone ? "max-sm:sr-only" : ""}`}
      >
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
}
