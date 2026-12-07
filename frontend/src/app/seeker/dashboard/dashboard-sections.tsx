import Link from "next/link";

import { ButtonLink, Card, EmptyState, StatusBadge } from "@/components/ui";
import type { Application, Vacancy } from "@/types";

export function DashboardMetrics({
  applications,
  savedVacancies,
}: {
  applications: Application[];
  savedVacancies: Vacancy[];
}) {
  const metrics = [
    {
      label: "Active",
      count: applications.filter(
        (application) => !["REJECTED", "WITHDRAWN", "OFFER_DECLINED"].includes(application.status),
      ).length,
    },
    {
      label: "Offers",
      count: applications.filter((application) => application.status === "OFFER").length,
    },
    { label: "Saved", count: savedVacancies.length },
    {
      label: "Placed",
      count: applications.filter((application) => application.status === "PLACEMENT").length,
    },
  ];

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {metrics.map(({ label, count }) => (
        <Card key={label}>
          <p className="text-sm text-muted">{label}</p>
          <p className="mt-2 font-display text-3xl">{count}</p>
        </Card>
      ))}
    </div>
  );
}

export function RecentApplications({ applications }: { applications: Application[] }) {
  return (
    <Card className="mt-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl">Recent applications</h2>
        <Link href="/seeker/applications" className="text-sm text-accent-text underline">
          View all
        </Link>
      </div>
      <div className="mt-4 grid gap-3">
        {applications.slice(0, 3).map((application) => (
          <Link
            key={application.id}
            href={`/seeker/applications/${application.id}`}
            className="flex items-center justify-between rounded-lg border border-border p-3"
          >
            <span>Application {application.id}</span>
            <StatusBadge status={application.status} />
          </Link>
        ))}
      </div>
    </Card>
  );
}

export function SavedVacancies({ vacancies }: { vacancies: Vacancy[] }) {
  return (
    <Card className="mt-6">
      <h2 className="text-xl">Saved vacancies</h2>
      {vacancies.length ? (
        <div className="mt-4 grid gap-3">
          {vacancies.slice(0, 3).map((vacancy) => (
            <Link
              href={`/seeker/jobs/${vacancy.slug}`}
              key={vacancy.id}
              className="rounded-lg border border-border p-3"
            >
              <strong>{vacancy.title}</strong>
              <p className="text-sm text-secondary">
                {vacancy.location} · {vacancy.salaryTerms}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No saved vacancies yet"
          action={<ButtonLink href="/seeker/jobs">Find jobs</ButtonLink>}
        />
      )}
    </Card>
  );
}
