import { StatusBadge, TableCell, TableRow } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { AdminJob } from "@/types/admin";

/** Renders one job row in the desktop moderation table. */
export function JobTableRow({
  job,
  onSelect,
}: {
  job: AdminJob;
  onSelect: (jobId: string) => void;
}) {
  return (
    <TableRow>
      <TableCell>
        <button
          type="button"
          onClick={() => onSelect(job.id)}
          className="min-h-11 text-left font-semibold underline underline-offset-4"
        >
          {job.title}
        </button>
      </TableCell>
      <TableCell>{job.employerName}</TableCell>
      <TableCell>
        <StatusBadge status={job.employerVerificationStatus} />
      </TableCell>
      <TableCell>{job.location}</TableCell>
      <TableCell>{formatDate(job.updatedAt)}</TableCell>
    </TableRow>
  );
}

/** Renders one job as a tappable card on phones. */
export function JobCard({ job, onSelect }: { job: AdminJob; onSelect: (jobId: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(job.id)}
      className="grid gap-2 rounded-[20px] border border-border/70 bg-white p-4 text-left"
    >
      <span className="font-semibold">{job.title}</span>
      <span className="text-sm text-secondary">
        {job.employerName} · {job.location}
      </span>
      <span className="flex items-center gap-2">
        <StatusBadge status={job.employerVerificationStatus} />
        <span className="text-[13px] text-muted">{formatDate(job.updatedAt)}</span>
      </span>
    </button>
  );
}
