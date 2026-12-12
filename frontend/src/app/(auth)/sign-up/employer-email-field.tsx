import { useId, useState } from "react";
import type { ChangeEvent, FocusEvent } from "react";

import { useController } from "react-hook-form";
import type { Control } from "react-hook-form";
import type { z } from "zod";

import { Button, Field, Input } from "@/components/ui";
import { employerSignUpSchema } from "@/schemas/auth";

const GMAIL_TYPO_SUFFIX = "@gmail.co";
const GMAIL_DOMAIN = "gmail.com";

type EmployerEmailFieldProps = {
  /** Connects the work email to the employer sign-up form. */
  control: Control<z.infer<typeof employerSignUpSchema>>;
  /** Restores focus to the work email after accepting the suggestion. */
  onFocusEmail: () => void;
};

/** Suggests the Gmail domain for a known typo without changing the mailbox name. */
function suggestGmailAddress(email: string) {
  if (!email.toLowerCase().endsWith(GMAIL_TYPO_SUFFIX)) {
    return undefined;
  }
  if (!employerSignUpSchema.shape.email.safeParse(email).success) {
    return undefined;
  }
  return `${email.slice(0, -GMAIL_TYPO_SUFFIX.length)}@${GMAIL_DOMAIN}`;
}

/** Offers an optional email correction after the employer leaves the field. */
export function EmployerEmailField({ control, onFocusEmail }: EmployerEmailFieldProps) {
  const {
    field,
    fieldState: { error },
  } = useController({ control, name: "email" });
  const [suggestedEmail, setSuggestedEmail] = useState<string>();
  const suggestionId = useId();
  const hasSuggestion = Boolean(suggestedEmail) && !error;

  /** Hides the previous hint while the employer edits the email address. */
  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    field.onChange(event);
    setSuggestedEmail(undefined);
  }

  /** Waits until the employer leaves the field so typing gmail.com does not trigger the hint. */
  function handleEmailBlur(event: FocusEvent<HTMLInputElement>) {
    field.onBlur();
    setSuggestedEmail(suggestGmailAddress(event.currentTarget.value));
  }

  /** Changes the address only when the employer picks the correction. */
  function handleApplySuggestion() {
    if (!suggestedEmail) {
      return;
    }
    field.onChange(suggestedEmail);
    setSuggestedEmail(undefined);
    onFocusEmail();
  }

  return (
    <Field label="Work email" error={error?.message}>
      <Input
        {...field}
        type="email"
        autoComplete="email"
        aria-describedby={hasSuggestion ? suggestionId : undefined}
        onChange={handleEmailChange}
        onBlur={handleEmailBlur}
      />
      <div className={hasSuggestion ? "flex flex-wrap items-center gap-x-3" : "sr-only"}>
        <p id={suggestionId} role="status" className="text-[13px] text-muted">
          {hasSuggestion ? `Did you mean ${GMAIL_DOMAIN}?` : null}
        </p>
        {hasSuggestion && (
          <Button
            type="button"
            variant="ghost"
            aria-describedby={suggestionId}
            onClick={handleApplySuggestion}
          >
            Use suggestion
          </Button>
        )}
      </div>
    </Field>
  );
}
