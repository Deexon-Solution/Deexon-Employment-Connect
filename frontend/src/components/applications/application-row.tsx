import Link from "next/link";

import { StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Application } from "@/types";

export function ApplicationRow({ application }: { application: Application }) {
  const vacancy = application.vacancy;
  const title = vacancy?.title ?? "Job unavailable";
  const employer = vacancy?.employer?.name ?? "Employer unavailable";
  const location = vacancy?.location;

  return (
    <Link
      href={`/seeker/applications/${application.id}`}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border p-4 hover:bg-surface max-[639px]:grid-cols-1"
    >
      <span className="min-w-0">
        <span className="block truncate font-display text-[20px] uppercase leading-tight">
          {title}
        </span>
        <span className="mt-1 block truncate text-[13px] text-secondary">
          {employer}
          {location && ` · ${location}`}
        </span>
      </span>
      <span className="flex items-center justify-between gap-4 min-[640px]:justify-end">
        <time
          dateTime={application.appliedAt}
          className="text-[13px] text-secondary min-[640px]:order-1"
        >
          {formatDate(application.appliedAt)}
        </time>
        <StatusBadge status={application.status} />
        <span className="label-caps text-[11px] font-semibold min-[640px]:order-2 max-[639px]:hidden">
          VIEW →
        </span>
      </span>
    </Link>
  );
}
