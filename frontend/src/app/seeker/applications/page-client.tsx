"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { ApplicationRow } from "@/components/applications/application-row";
import {
  isApplicationInGroup,
  type ApplicationStatusGroup,
} from "@/components/applications/application-status";
import { ButtonLink, EmptyState, ErrorState, PageHeader, Skeleton, Tabs } from "@/components/ui";
import { useApplications } from "@/app/seeker/applications/use-applications";

const groups: ApplicationStatusGroup[] = ["active", "interviews", "offers", "closed"];
const labels: Record<ApplicationStatusGroup, string> = {
  active: "ACTIVE",
  interviews: "INTERVIEWS",
  offers: "OFFERS",
  closed: "CLOSED",
};

function ApplicationsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = useApplications();
  const selected = searchParams.get("tab");
  const active = groups.includes(selected as ApplicationStatusGroup)
    ? (selected as ApplicationStatusGroup)
    : "active";

  if (query.isPending) return <Skeleton className="h-96" />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;
  const applications = [...(query.data ?? [])].sort(
    (a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt),
  );
  const tabs = groups.map((group) => ({
    id: group,
    label: `${labels[group]} (${applications.filter((application) => isApplicationInGroup(application.status, group)).length})`,
  }));
  const filtered = applications.filter((application) =>
    isApplicationInGroup(application.status, active),
  );

  function changeTab(id: string) {
    if (!groups.includes(id as ApplicationStatusGroup)) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", id);
    router.replace(`/seeker/applications?${params.toString()}`, { scroll: false });
  }

  const emptyMessages: Record<ApplicationStatusGroup, string> = {
    active: "You have no active applications.",
    interviews: "You have no interviews scheduled.",
    offers: "You have no offers to review.",
    closed: "You have no closed applications.",
  };

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="YOUR PROGRESS" title="Applications" />
      <Tabs
        tabs={tabs}
        active={active}
        onChange={changeTab}
        label="Application status"
        className="overflow-x-auto"
      />
      {filtered.length ? (
        <div data-reveal-children="" className="border-t border-border">
          {filtered.map((application) => (
            <ApplicationRow application={application} key={application.id} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={emptyMessages[active]}
          action={<ButtonLink href="/seeker/jobs">FIND JOBS</ButtonLink>}
        />
      )}
    </div>
  );
}

export default function Applications() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <ApplicationsView />
    </Suspense>
  );
}
