import type { FieldErrors } from "react-hook-form";

import type { BusinessSetupInput } from "@/types";

/** Orders the steps for both keyboard navigation and saved drafts. */
export const SETUP_STEPS = ["business", "contact", "documents"] as const;

/** Identifies the part of setup the employer is currently completing. */
export type SetupStep = (typeof SETUP_STEPS)[number];

/** Supplies the stepper labels and the names announced as focus moves between steps. */
export const SETUP_STEP_TITLES = {
  business: "Business",
  contact: "Contact",
  documents: "Documents",
} satisfies Record<SetupStep, string>;

/** Validates only the visible business or contact fields when moving forward. */
export const SETUP_FIELDS = {
  business: [
    "businessName",
    "industry",
    "registrationNumber",
    "description",
    "address",
    "city",
    "state",
  ],
  contact: ["contactName", "contactPhone", "contactEmail"],
} satisfies Record<Exclude<SetupStep, "documents">, (keyof BusinessSetupInput)[]>;

export const DOCUMENTS_FIELD_ID = "verification-documents";

/** Informs the employer that either document type meets the minimum requirement. */
export const MISSING_DOCUMENT = "Add at least one verification document.";

/** Returns summary messages in the same order as their fields. */
export function getSetupErrors(
  step: SetupStep,
  errors: FieldErrors<BusinessSetupInput>,
  isDocumentMissing: boolean,
) {
  if (step === "documents") {
    return isDocumentMissing ? [{ fieldId: DOCUMENTS_FIELD_ID, message: MISSING_DOCUMENT }] : [];
  }

  return SETUP_FIELDS[step].flatMap((fieldId) => {
    const message = errors[fieldId]?.message;
    return message ? [{ fieldId, message }] : [];
  });
}
