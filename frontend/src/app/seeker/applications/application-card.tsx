import Link from "next/link";

import { Card, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Application, Vacancy } from "@/types";

export function ApplicationCard({
  application,
  vacancy,
}: {
  application: Application;
  vacancy?: Vacancy;
}) {
  return (
    <Link href={`/seeker/applications/${application.id}`}>
      <Card className="relative">
        <div className="absolute right-4 top-4">
          <StatusBadge status={application.status} />
        </div>
        <p className="text-xs text-muted">
          Applied on{" "}
          <time dateTime={application.appliedAt}>{formatDate(application.appliedAt)}</time>
        </p>
        <h2 className="mt-3 pr-32 text-xl">{vacancy?.title ?? "Vacancy"}</h2>
        <p className="mt-2 text-sm text-secondary">
          {vacancy?.location} · Last updated{" "}
          <time dateTime={application.updatedAt}>{formatDate(application.updatedAt)}</time>
        </p>
      </Card>
    </Link>
  );
}
