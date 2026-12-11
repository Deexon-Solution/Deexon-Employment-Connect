"use client";

import { useId } from "react";

import { AlertCircle } from "lucide-react";

import { FileDrop, UploadedFile } from "@/components/ui";
import type { EmployerDocument } from "@/types";

import { DOCUMENT_ACCEPT, DOCUMENT_HINT, DOCUMENT_SLOTS } from "./setup-documents";
import { DOCUMENTS_FIELD_ID, MISSING_DOCUMENT } from "./setup-steps";
import type { useSetupDocuments } from "./use-setup-documents";

type DocumentFieldsProps = {
  /** Supplies pending and saved files with their selection and removal actions. */
  documents: ReturnType<typeof useSetupDocuments>;
  /** Indicates an attempt to submit without an eligible verification file. */
  isMissing: boolean;
};

/** Gives each verification file its own chooser, selected files and inline errors. */
export function DocumentFields({ documents, isMissing }: DocumentFieldsProps) {
  const errorId = useId();
  const { kept, draft, errors, handleChooseDocument, handleRemoveSelection, handleRemoveSaved } =
    documents;

  return (
    <div
      id={DOCUMENTS_FIELD_ID}
      tabIndex={-1}
      role="group"
      aria-label="Verification documents"
      aria-describedby={isMissing ? errorId : undefined}
      className="grid gap-5"
    >
      <p className="text-[15px] text-secondary">We check every business before its jobs go live.</p>
      {DOCUMENT_SLOTS.map(({ kind, label }) => {
        const slotErrorId = `${errorId}-${kind}`;
        const slotError = errors[kind];

        return (
          <div
            key={kind}
            role="group"
            aria-label={label}
            aria-describedby={slotError ? slotErrorId : undefined}
            className="grid gap-2"
          >
            <div
              className={
                "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3"
              }
            >
              <FileDrop
                label={label}
                hint={DOCUMENT_HINT}
                accept={DOCUMENT_ACCEPT}
                onFile={(file) => handleChooseDocument(kind, file)}
              />
            </div>
            {slotError && <DocumentError id={slotErrorId} message={slotError} />}
            {draft.selected
              .filter((document) => document.kind === kind)
              .map((document) => (
                <UploadedFile
                  key={document.kind}
                  name={document.name}
                  size={document.size}
                  onRemove={() => handleRemoveSelection(kind)}
                />
              ))}
            {kept
              .filter((document) => document.kind === kind)
              .map((document) => (
                <SavedVerificationFile
                  key={document.id}
                  document={document}
                  onRemove={handleRemoveSaved}
                />
              ))}
          </div>
        );
      })}
      {kept
        .filter((document) => document.kind === "OTHER")
        .map((document) => (
          <SavedVerificationFile
            key={document.id}
            document={document}
            onRemove={handleRemoveSaved}
          />
        ))}
      {isMissing && <DocumentError id={errorId} message={MISSING_DOCUMENT} />}
    </div>
  );
}

type SavedVerificationFileProps = {
  /** Supplies the file metadata and its last review status. */
  document: EmployerDocument;
  /** Queues the file for removal on submission. */
  onRemove: (id: string) => void;
};

/** Identifies rejected files so an employer can replace them before resubmitting. */
function SavedVerificationFile({ document, onRemove }: SavedVerificationFileProps) {
  return (
    <div>
      <UploadedFile
        name={document.name}
        size={document.size}
        onRemove={() => onRemove(document.id)}
      />
      {document.status === "REJECTED" && (
        <p className="mt-1 text-[13px] text-danger">This document was rejected.</p>
      )}
    </div>
  );
}

type DocumentErrorProps = {
  /** Connects the error to the file picker group. */
  id: string;
  /** Tells the employer which part of the document requirement wasn't met. */
  message: string;
};

/** Matches the kit's inline error pattern for the file controls. */
function DocumentError({ id, message }: DocumentErrorProps) {
  return (
    <p id={id} role="alert" className="flex items-center gap-1.5 text-[13px] text-danger">
      <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}
