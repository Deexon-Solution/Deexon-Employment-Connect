import { FileText } from "lucide-react";

import { API_BASE_URL } from "@/lib/api";
import type { Document } from "@/types";

/** Writes a file size in whole kilobytes, or megabytes above 1 MB. */
function formatFileSize(size: number) {
  return size >= 1_000_000
    ? `${(size / 1_000_000).toFixed(1)} MB`
    : `${Math.round(size / 1000)} KB`;
}

/** One applicant document; opens it in a new tab when the API sent a link. */
export function ApplicantDocumentLink({ document }: { document: Document }) {
  const label = document.type === "CV" ? "CV" : "Certificate";
  const content = (
    <>
      <FileText className="size-4 shrink-0 text-secondary" aria-hidden="true" />
      <span className="min-w-0 flex-1 break-words font-semibold">{document.name}</span>
      <span className="text-secondary">
        {label} · {formatFileSize(document.size)}
      </span>
    </>
  );
  const rowClass =
    "flex min-h-11 flex-wrap items-center gap-2 rounded-[14px] border border-border/70 bg-white px-3 py-2 text-[13px]";
  if (!document.url) {
    return <div className={rowClass}>{content}</div>;
  }
  return (
    <a
      href={document.url.startsWith("/") ? `${API_BASE_URL}${document.url}` : document.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${rowClass} transition-colors hover:border-ink`}
    >
      {content}
    </a>
  );
}
