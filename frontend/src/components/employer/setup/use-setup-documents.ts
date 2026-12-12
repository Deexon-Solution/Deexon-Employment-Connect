"use client";

import { useState } from "react";

import type { EmployerDocument, EmployerDocumentInput } from "@/types";

import { parseSetupDocument } from "./setup-documents";
import type { SetupDraft } from "./setup-draft";

/** Stages new files and removals between steps without modifying the profile before submission. */
export function useSetupDocuments(saved: EmployerDocument[], initial?: SetupDraft["documents"]) {
  const [draft, setDraft] = useState(initial ?? { selected: [], removedIds: [] });
  const [errors, setErrors] = useState<Partial<Record<EmployerDocumentInput["kind"], string>>>({});
  const kept = saved.filter(({ id }) => !draft.removedIds.includes(id));
  const hasUsableDocument =
    kept.some(({ status }) => status !== "REJECTED") || draft.selected.length > 0;

  /** Retains the last valid selection when a replacement file isn't accepted. */
  function handleChooseDocument(kind: EmployerDocumentInput["kind"], file: File) {
    const result = parseSetupDocument(kind, file);
    setErrors((previous) => ({ ...previous, [kind]: result.error }));
    const document = result.document;
    if (!document) {
      return;
    }

    setDraft((previous) => ({
      ...previous,
      selected: [...previous.selected.filter((selected) => selected.kind !== kind), document],
    }));
  }

  /** Forgets the selection when removed by the employer or acknowledged by the service. */
  function handleRemoveSelection(kind: EmployerDocumentInput["kind"]) {
    setDraft((previous) => ({
      ...previous,
      selected: previous.selected.filter((document) => document.kind !== kind),
    }));
    setErrors((previous) => ({ ...previous, [kind]: undefined }));
  }

  /** Hides an existing upload and queues its removal only when setup is submitted. */
  function handleRemoveSaved(id: string) {
    setDraft((previous) => ({ ...previous, removedIds: [...previous.removedIds, id] }));
  }

  return {
    draft,
    kept,
    errors,
    hasUsableDocument,
    handleChooseDocument,
    handleRemoveSelection,
    handleRemoveSaved,
  };
}
