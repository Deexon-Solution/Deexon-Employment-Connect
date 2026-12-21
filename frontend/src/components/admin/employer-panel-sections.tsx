import { API_BASE_URL } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Badge, StatusBadge } from "@/components/ui";
import { DetailField } from "@/components/admin/admin-panel";
import type { AdminEmployerDetail } from "@/types/admin";

/** Returns an absolute signed document link from a relative API path. */
export function buildDocumentHref(url: string) {
  if (url.startsWith("http")) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

/** Renders the business and contact fields for one employer. */
export function EmployerSummaryFields({ detail }: { detail: AdminEmployerDetail }) {
  const employer = detail.employer;
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={employer.verificationStatus} />
        {employer.suspendedAt && <Badge className="bg-danger text-white">SUSPENDED</Badge>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <DetailField label="Business" value={employer.name} />
        <DetailField label="Location" value={employer.location ?? ""} />
        <DetailField label="Contact person" value={employer.contactPerson ?? ""} />
        <DetailField label="Phone" value={employer.phone ?? ""} />
        <DetailField label="Email" value={employer.email ?? ""} />
        <DetailField label="Documents" value={String(employer.documentCount)} />
        <DetailField label="Last updated" value={formatDate(employer.updatedAt)} />
        <DetailField label="Verification note" value={employer.verificationNote ?? ""} />
      </div>
      <EmployerBusinessFields business={detail.business} />
    </div>
  );
}

/** Renders the business profile fields staff check before verifying. */
function EmployerBusinessFields({ business }: { business: AdminEmployerDetail["business"] }) {
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        <DetailField label="Registration number" value={business.registrationNumber ?? ""} />
        <DetailField label="Industry" value={business.industry ?? ""} />
        <DetailField label="State" value={business.state ?? ""} />
        <DetailField label="Website" value={business.website ?? ""} />
      </div>
      <DetailField label="Address" value={business.address ?? ""} />
      <DetailField label="Description" value={business.description ?? ""} />
    </div>
  );
}

/** Renders verification documents, each opened through its signed link. */
export function EmployerDocuments({ detail }: { detail: AdminEmployerDetail }) {
  return (
    <section className="grid gap-3">
      <h3 className="font-display text-[20px] leading-none">Documents</h3>
      {detail.documents.length === 0 ? (
        <p className="text-sm text-secondary">No documents submitted.</p>
      ) : (
        <ul className="grid gap-2">
          {detail.documents.map((document) => (
            <li key={document.id} className="rounded-[16px] border border-border/70 p-3">
              <a
                href={buildDocumentHref(document.url)}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold underline underline-offset-4"
              >
                {document.name} →
              </a>
              <p className="mt-1 text-[13px] text-secondary">
                {document.kind} · {document.status} · {formatDate(document.uploadedAt)}
              </p>
              {document.rejectionReason && (
                <p className="mt-1 text-[13px] text-danger">{document.rejectionReason}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Renders past admin decisions for one employer. */
export function EmployerHistory({ detail }: { detail: AdminEmployerDetail }) {
  return (
    <section className="grid gap-3">
      <h3 className="font-display text-[20px] leading-none">History</h3>
      {detail.history.length === 0 ? (
        <p className="text-sm text-secondary">No admin actions recorded yet.</p>
      ) : (
        <ul className="grid gap-2">
          {detail.history.map((entry) => (
            <li key={entry.id} className="rounded-[16px] border border-border/70 p-3 text-sm">
              <span className="font-semibold">{entry.action}</span>{" "}
              <span className="text-secondary">· {formatDate(entry.createdAt)}</span>
              {entry.note && <p className="mt-1 text-secondary">{entry.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
