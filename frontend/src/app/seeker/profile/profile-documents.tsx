"use client";

import { useState } from "react";

import { DOCUMENT_ACCEPT } from "@/services/seeker/documents";
import { Button, FileDrop, UploadedFile } from "@/components/ui";
import type { Document, SeekerProfile } from "@/types";

import { ProfileSection } from "./profile-section";

export function ProfileDocuments({
  documents,
  uploading,
  uploadError,
  retryFiles,
  onUpload,
  setUploadError,
  saveDraft,
  removeDocument,
}: {
  documents: Document[];
  uploading: boolean;
  uploadError: string;
  retryFiles: Record<string, File>;
  onUpload: (file: File, retryOf?: string) => void;
  setUploadError: (message: string) => void;
  saveDraft: (input: Partial<SeekerProfile>) => Promise<void>;
  removeDocument: (id: string) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await saveDraft({ documents });
    setSaving(false);
  }

  return (
    <ProfileSection id="documents" title="Documents" saving={saving} onSave={() => void save()}>
      <FileDrop
        label={uploading ? "Uploading..." : "Upload a document"}
        hint="PDF, DOC, or DOCX under 5 MB"
        accept={DOCUMENT_ACCEPT}
        disabled={uploading}
        onFile={onUpload}
      />
      {uploadError && (
        <p role="alert" className="text-sm text-danger">
          {uploadError}
        </p>
      )}
      {documents.length ? (
        documents.map((document) =>
          document.status === "FAILED" ? (
            <div
              key={document.id}
              className="flex min-h-14 items-center justify-between gap-3 rounded-[20px] border border-border/70 bg-white px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{document.name}</p>
                <p className="text-xs text-danger">Upload failed</p>
              </div>
              <Button
                variant="outline"
                disabled={uploading}
                onClick={() => {
                  const file = retryFiles[document.id];
                  if (file) {
                    onUpload(file, document.id);
                  } else {
                    setUploadError("Choose the file again to retry.");
                  }
                }}
              >
                Retry
              </Button>
            </div>
          ) : (
            <UploadedFile
              key={document.id}
              name={document.name}
              size={document.size}
              onRemove={() => void removeDocument(document.id)}
            />
          ),
        )
      ) : (
        <p className="text-sm text-secondary">No documents yet. Add your CV.</p>
      )}
    </ProfileSection>
  );
}
