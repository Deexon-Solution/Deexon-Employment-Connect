import { DetailField } from "@/components/admin/admin-panel";
import { formatAdminStatus, listAccommodationLines } from "@/components/admin/admin-format";
import { StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { AdminJobDetail } from "@/types/admin";

/** Renders every submitted field of one job, including accommodation. */
export function JobDetailFields({ job }: { job: AdminJobDetail }) {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={job.moderationStatus} />
        <StatusBadge status={job.employer.verificationStatus} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <DetailField label="Employer" value={job.employer.name} />
        <DetailField
          label="Employer verification"
          value={formatAdminStatus(job.employer.verificationStatus)}
        />
        <DetailField label="Location" value={job.location} />
        <DetailField label="Job type" value={job.jobType} />
        <DetailField label="Category" value={job.category} />
        <DetailField label="Salary terms" value={job.salaryTerms} />
        <DetailField label="Closing date" value={formatDate(job.closingDate)} />
        <DetailField label="Moderation note" value={job.moderationNote ?? ""} />
      </div>
      <section className="grid gap-2">
        <h3 className="font-display text-[20px] uppercase leading-none">Description</h3>
        <p className="whitespace-pre-wrap text-sm text-secondary">{job.description}</p>
      </section>
      {job.requirements.length > 0 && (
        <section className="grid gap-2">
          <h3 className="font-display text-[20px] uppercase leading-none">Requirements</h3>
          <ul className="grid gap-1 text-sm text-secondary">
            {job.requirements.map((requirement) => (
              <li key={requirement}>· {requirement}</li>
            ))}
          </ul>
        </section>
      )}
      {job.skills.length > 0 && (
        <section className="grid gap-2">
          <h3 className="font-display text-[20px] uppercase leading-none">Skills</h3>
          <p className="text-sm text-secondary">{job.skills.join(", ")}</p>
        </section>
      )}
      <section className="grid gap-2">
        <h3 className="font-display text-[20px] uppercase leading-none">Accommodation</h3>
        <ul className="grid gap-1 text-sm text-secondary">
          {listAccommodationLines(job.accommodation).map((line) => (
            <li key={line}>· {line}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
