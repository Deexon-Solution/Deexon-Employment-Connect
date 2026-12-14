"use client";

import { Button, Modal } from "@/components/ui";

type LeaveJobDialogProps = {
  /** Shows the dialog while an unsaved form is being left. */
  open: boolean;
  /** Keeps editing without navigating away. */
  onKeepEditing: () => void;
  /** Leaves the form and discards unsaved changes. */
  onLeave: () => void;
};

/** Asks before discarding changes that were not saved as a draft. */
export function LeaveJobDialog({ open, onKeepEditing, onLeave }: LeaveJobDialogProps) {
  return (
    <Modal
      open={open}
      title="Leave without saving?"
      onClose={onKeepEditing}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onKeepEditing}>
            Keep editing
          </Button>
          <Button type="button" variant="danger-solid" onClick={onLeave}>
            LEAVE WITHOUT SAVING
          </Button>
        </>
      }
    >
      <p className="text-sm text-secondary">
        Your changes have not been saved as a draft. Leaving now discards them.
      </p>
    </Modal>
  );
}
