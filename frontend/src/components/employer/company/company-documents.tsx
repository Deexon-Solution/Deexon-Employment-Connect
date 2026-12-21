"use client";

import { ButtonLink, Card } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import type { EmployerDocument, EmployerProfile } from "@/types";

import { EMPLOYER_ROUTES } from "../employer-routes";
import { DOCUMENT_KIND_LABELS, DOCUMENT_STATUS_LABELS, formatDocumentSize } from "./company-labels";

const ROW_CLASSES =
  "flex min-h-11 flex-wrap items-center justify-between gap-2 border border-border " +
  "px-3 py-2 text-[13px]";

type CompanyDocumentsProps = {
  /** Supplies the verification files and the state that controls editing. */
  profile: EmployerProfile;
};

/** Lists the verification files with their review state and privacy note. */
export function CompanyDocuments({ profile }: CompanyDocumentsProps) {
  const canEdit =
    profile.verificationStatus === "NOT_SUBMITTED" ||
    profile.verificationStatus === "CHANGES_REQUESTED";

  return (
    <Card className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="font-display text-[28px] uppercase leading-none">Verification documents</h2>
        {canEdit && (
          <ButtonLink href={EMPLOYER_ROUTES.setup} variant="outline">
            UPDATE DOCUMENTS
          </ButtonLink>
        )}
      </div>
      <p className="text-sm text-secondary">
        These files are used only to verify your business. Job seekers never see them.
      </p>
      {profile.documents.length > 0 ? (
        <ul className="grid gap-2">
          {profile.documents.map((document) => (
            <DocumentRow key={document.id} document={document} />
          ))}
        </ul>
      ) : (
        <p className="text-sm">No verification documents yet.</p>
      )}
    </Card>
  );
}

type DocumentRowProps = {
  /** Supplies the file name, kind, size, upload date and review state. */
  document: EmployerDocument;
};

/** Joins the file kind, size and upload date into one summary line. */
function describeDocument(document: EmployerDocument) {
  return (
    `${DOCUMENT_KIND_LABELS[document.kind]} · ${formatDocumentSize(document.size)} ` +
    `· Uploaded ${formatDate(document.uploadedAt)}`
  );
}

/** Shows one verification file in a bordered row. */
function DocumentRow({ document }: DocumentRowProps) {
  return (
    <li className={ROW_CLASSES}>
      <span className="min-w-0 break-words">
        <span className="block font-semibold">{document.name}</span>
        <span className="block text-secondary">{describeDocument(document)}</span>
      </span>
      <span
        className={cn(
          "label-caps border px-2 py-1 text-[10px] font-bold",
          document.status === "REJECTED" ? "border-danger text-danger" : "border-ink text-ink",
        )}
      >
        {DOCUMENT_STATUS_LABELS[document.status]}
      </span>
    </li>
  );
}
