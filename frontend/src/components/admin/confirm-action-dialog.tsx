"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { Button, Field, Modal, Textarea } from "@/components/ui";

/** Renders a confirmation dialog that collects a validated note before submitting. */
export function ConfirmActionDialog({
  open,
  title,
  description,
  confirmLabel,
  isDestructive = false,
  requiresNote = true,
  isPending = false,
  error,
  onClose,
  onConfirm,
  children,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  isDestructive?: boolean;
  requiresNote?: boolean;
  isPending?: boolean;
  /** API error message to show inside the dialog. */
  error?: string;
  onClose: () => void;
  onConfirm: (note: string) => void;
  children?: ReactNode;
}) {
  const [note, setNote] = useState("");
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);

  const needsNote = requiresNote && note.trim().length === 0;
  const showNoteError = hasTriedSubmit && needsNote;

  /** Submits only after the required note has been entered. */
  function handleConfirm() {
    setHasTriedSubmit(true);
    if (needsNote) {
      return;
    }
    onConfirm(note.trim());
  }

  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button
            variant={isDestructive ? "danger-solid" : "primary"}
            onClick={handleConfirm}
            loading={isPending}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <p className="text-sm text-secondary">{description}</p>
        {error && (
          <p role="alert" className="border border-danger bg-white px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        {children}
        <Field
          label={requiresNote ? "Note" : "Note (optional)"}
          error={showNoteError ? "Enter a note before continuing." : undefined}
        >
          <Textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={500}
            showCount
            aria-invalid={showNoteError || undefined}
            placeholder="This note is shown to the affected user where applicable."
          />
        </Field>
      </div>
    </Modal>
  );
}
