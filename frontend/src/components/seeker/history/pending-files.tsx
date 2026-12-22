"use client";

import { useState } from "react";

import { FileDrop, UploadedFile } from "@/components/ui";
import { DOCUMENT_ACCEPT, documentProblem } from "@/services/seeker/documents";

type PendingFilesProps = {
  files: File[];
  onChange: (files: File[]) => void;
  /** Heading above the box, such as "Certificates or transcripts". */
  label: string;
  /** What these files are for, shown inside the box. */
  hint: string;
};

/** Lets the seeker pick certificates while filling in the form; they upload on save. */
export function PendingFiles({ files, onChange, label, hint }: PendingFilesProps) {
  const [error, setError] = useState("");

  /** Adds a file after checking its type and size. */
  function handleFile(file: File) {
    const problem = documentProblem(file);
    setError(problem ?? "");
    if (!problem) {
      onChange([...files, file]);
    }
  }

  return (
    <div className="grid gap-2">
      <p className="m-0 text-sm font-semibold">
        {label} <span className="font-normal text-secondary">(optional, one or more)</span>
      </p>
      {files.map((file, index) => (
        <UploadedFile
          key={`${file.name}-${index}`}
          name={file.name}
          size={file.size}
          onRemove={() => onChange(files.filter((_, position) => position !== index))}
        />
      ))}
      <FileDrop
        label={files.length ? "Add another file" : "Choose a file"}
        hint={`${hint} PDF, JPG or PNG, up to 5 MB each. Uploads when you save.`}
        accept={DOCUMENT_ACCEPT}
        onFile={handleFile}
      />
      {error && (
        <p className="m-0 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
