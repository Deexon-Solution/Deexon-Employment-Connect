"use client";

import { useState } from "react";

import { EmptyState, ErrorState, Skeleton, Tabs } from "@/components/ui";
import { ApplicationCard } from "@/app/seeker/applications/application-card";
import { useApplications } from "@/app/seeker/applications/use-applications";

export default function Applications() {
  const [tab, setTab] = useState("all");
  const { applications, vacancies, error } = useApplications();

  if (error) {
    return <ErrorState onRetry={() => location.reload()} />;
  }
  if (!applications) {
    return <Skeleton className="h-96" />;
  }

  const filtered = applications.filter(
    (item) =>
      tab === "all" ||
      (tab === "active" && !["REJECTED", "WITHDRAWN", "OFFER_DECLINED"].includes(item.status)) ||
      (tab === "offers" && item.status === "OFFER") ||
      (tab === "closed" && ["REJECTED", "WITHDRAWN", "OFFER_DECLINED"].includes(item.status)),
  );
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
        Your applications
      </p>
      <h1 className="mt-3 text-4xl">Application pipeline</h1>
      <div className="mt-6">
        <Tabs
          tabs={[
            ["all", "All"],
            ["active", "Active"],
            ["offers", "Offers"],
            ["closed", "Closed"],
          ].map(([id, label]) => ({ id, label }))}
          active={tab}
          onChange={setTab}
        />
      </div>
      <div className="mt-6 grid gap-4">
        {filtered.length ? (
          filtered.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              vacancy={vacancies[application.vacancyId]}
            />
          ))
        ) : (
          <EmptyState title="No applications in this view" />
        )}
      </div>
    </div>
  );
}
