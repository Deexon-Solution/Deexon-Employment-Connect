import { BusinessFields } from "./business-fields";
import { ContactFields } from "./contact-fields";
import { DocumentFields } from "./document-fields";
import type { SetupStep } from "./setup-steps";
import type { useSetupDocuments } from "./use-setup-documents";

type SetupFieldsProps = {
  /** Shows only the fields relevant to the current step. */
  step: SetupStep;
  /** Supplies the staged document selection and removals. */
  documents: ReturnType<typeof useSetupDocuments>;
  /** Indicates an attempt to submit without an eligible document. */
  isDocumentMissing: boolean;
};

/** Reuses the same fieldset as the employer moves through business, contact and evidence. */
export function SetupFields({ step, documents, isDocumentMissing }: SetupFieldsProps) {
  if (step === "contact") {
    return <ContactFields />;
  }
  if (step === "documents") {
    return <DocumentFields documents={documents} isMissing={isDocumentMissing} />;
  }

  return (
    <div className="grid gap-7">
      <p className="text-[15px] leading-[1.7] text-secondary">
        We check every business before its jobs go live. It keeps job seekers safe and takes about
        two working days.
      </p>
      <BusinessFields />
    </div>
  );
}
