"use client";

import { useState } from "react";

import { FileDrop, UploadedFile } from "@/components/ui";
import {
  deleteSeekerDocument,
  DOCUMENT_ACCEPT,
  documentProblem,
  uploadSeekerDocument,
} from "@/services/seeker/documents";
import type { Document } from "@/types";

type EducationDocumentsProps = {
  entryId: string;
  documents: Document[];
  onChange: (documents: Document[]) => void;
};

/** Certificates and transcripts attached to one education entry. */
export function EducationDocuments({ entryId, documents, onChange }: EducationDocumentsProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  /** Uploads a supporting document straight into this entry. */
  async function handleFile(file: File) {
    const problem = documentProblem(file);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setIsUploading(true);
    try {
      const document = await uploadSeekerDocument(file, "CERTIFICATE", entryId);
      onChange([...documents, document]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to upload the file.");
    } finally {
      setIsUploading(false);
    }
  }

  /** Removes one supporting document. */
  async function handleRemove(id: string) {
    await deleteSeekerDocument(id);
    onChange(documents.filter((document) => document.id !== id));
  }

  return (
    <div className="grid gap-2">
      {documents.map((document) => (
        <UploadedFile
          key={document.id}
          name={document.name}
          size={document.size}
          onRemove={() => void handleRemove(document.id)}
        />
      ))}
      <FileDrop
        label={isUploading ? "Uploading..." : "Add a certificate or transcript"}
        hint="PDF, JPG or PNG, up to 5 MB"
        accept={DOCUMENT_ACCEPT}
        disabled={isUploading}
        onFile={(file) => void handleFile(file)}
      />
      {error && (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
