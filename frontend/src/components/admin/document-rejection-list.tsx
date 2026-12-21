"use client";

import { Checkbox, Field, Input } from "@/components/ui";
import type { AdminEmployerDocument, DocumentRejection } from "@/types/admin";

/** Updates one document's rejection reason in the rejection list. */
function setRejectionReason(rejections: DocumentRejection[], documentId: string, reason: string) {
  return rejections.map((rejection) =>
    rejection.documentId === documentId ? { ...rejection, reason } : rejection,
  );
}

/** Renders document checkboxes with a required reason for each rejected document. */
export function DocumentRejectionList({
  documents,
  rejections,
  onChange,
}: {
  documents: AdminEmployerDocument[];
  rejections: DocumentRejection[];
  onChange: (rejections: DocumentRejection[]) => void;
}) {
  /** Toggles one document in or out of the rejection list. */
  function handleToggle(documentId: string, isChecked: boolean) {
    if (isChecked) {
      onChange([...rejections, { documentId, reason: "" }]);
      return;
    }
    onChange(rejections.filter((rejection) => rejection.documentId !== documentId));
  }

  if (documents.length === 0) {
    return <p className="text-sm text-secondary">No documents to reject.</p>;
  }

  return (
    <div className="grid gap-3">
      <p className="label-caps text-[11px] text-muted">Reject documents (optional)</p>
      {documents.map((document) => {
        const rejection = rejections.find((entry) => entry.documentId === document.id);
        const isRejected = Boolean(rejection);
        return (
          <div key={document.id} className="grid gap-2 rounded-[16px] border border-border/70 p-3">
            <Checkbox
              label={document.name}
              checked={isRejected}
              onChange={(event) => handleToggle(document.id, event.target.checked)}
            />
            {isRejected && (
              <Field label="Rejection reason">
                <Input
                  value={rejection?.reason ?? ""}
                  onChange={(event) =>
                    onChange(setRejectionReason(rejections, document.id, event.target.value))
                  }
                  placeholder="Why is this document not acceptable?"
                />
              </Field>
            )}
          </div>
        );
      })}
    </div>
  );
}
