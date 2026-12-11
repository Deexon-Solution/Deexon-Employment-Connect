"use client";

import { useEffect, useRef } from "react";

import { AlertCircle } from "lucide-react";

import type { getSetupErrors } from "./setup-steps";

type SetupErrorsProps = {
  /** Counts failed attempts so the summary can take focus again on retry. */
  attempt: number;
  /** Lists visible field errors in form order. */
  errors: ReturnType<typeof getSetupErrors>;
};

/** Summarizes validation errors and gives keyboard users a shortcut to each field. */
export function SetupErrors({ attempt, errors }: SetupErrorsProps) {
  const summaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    summaryRef.current?.focus();
  }, [attempt]);

  if (attempt === 0 || errors.length === 0) {
    return null;
  }

  return (
    <div
      ref={summaryRef}
      tabIndex={-1}
      role="alert"
      className="grid gap-2 border border-danger bg-surface px-4 py-3 text-sm"
    >
      <p className="flex items-center gap-2 font-semibold">
        <AlertCircle className="size-4 shrink-0 text-danger" aria-hidden="true" />
        Check the following before you continue:
      </p>
      <ul className="pl-6">
        {errors.map(({ fieldId, message }) => (
          <li key={fieldId}>
            <a className="inline-flex min-h-11 items-center underline" href={`#${fieldId}`}>
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
