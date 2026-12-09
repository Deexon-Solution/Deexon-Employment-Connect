"use client";

import { Field, FileDrop, UploadedFile } from "@/components/ui";
import type { SeekerProfile } from "@/types";

import type { StepErrors } from "./types";

export function CvStep({
  draft,
  onChange,
  onUpload,
  uploading,
  errors,
}: {
  draft: SeekerProfile;
  onChange: (patch: Partial<SeekerProfile>) => void;
  onUpload: (file: File) => void;
  uploading: boolean;
  errors: StepErrors;
}) {
  const cv = draft.documents.find((document) => document.type === "CV");

  return (
    <Field label="Your CV" hint="PDF or Word, up to 5 MB" error={errors.cv}>
      {cv ? (
        <UploadedFile
          name={cv.name}
          size={cv.size}
          onRemove={() =>
            onChange({ documents: draft.documents.filter((document) => document.id !== cv.id) })
          }
        />
      ) : (
        <FileDrop
          label="Upload your CV"
          hint="PDF or Word, up to 5 MB"
          accept=".pdf,.doc,.docx"
          disabled={uploading}
          onFile={onUpload}
        />
      )}
    </Field>
  );
}
