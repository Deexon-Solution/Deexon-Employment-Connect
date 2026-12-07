"use client";
import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getApplication, getVacancy, withdraw } from "@/services/seeker";
import { canTransition } from "@/lib/status-transitions";
import { isNotFoundError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import {
  Button,
  Card,
  ErrorState,
  getStatusLabel,
  NotFoundState,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
function ApplicationView() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const appQuery = useQuery({ queryKey: ["application", id], queryFn: () => getApplication(id) });
  const app = appQuery.data;
  const vacancyQuery = useQuery({
    queryKey: ["vacancy", app?.vacancyId],
    queryFn: () => getVacancy(app!.vacancyId),
    enabled: !!app,
  });
  const vacancy = vacancyQuery.data;
  const [message, setMessage] = useState("");
  const unavailableMessage =
    app?.status === "REJECTED"
      ? "Thank you for applying. The employer has decided to proceed with another candidate."
      : "This application cannot be withdrawn now.";
  if (appQuery.isPending) {
    return <Skeleton className="h-96" />;
  }
  if (appQuery.isError)
    return isNotFoundError(appQuery.error) ? (
      <NotFoundState
        title="Application not found"
        message="This application does not exist or is no longer available."
        href="/seeker/applications"
        actionLabel="Back to applications"
      />
    ) : (
      <ErrorState onRetry={() => appQuery.refetch()} />
    );
  if (!app) {
    return <Skeleton className="h-96" />;
  }
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
        Application detail
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl">{vacancy?.title ?? "Application"}</h1>
          <p className="mt-2 text-secondary">{vacancy?.location}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <h2 className="text-2xl">Status timeline</h2>
          <div className="mt-5 grid gap-4">
            {app.statusHistory.map((event) => (
              <div key={`${event.status}-${event.date}`} className="flex items-start gap-3">
                <span className="mt-1 size-3 rounded-full bg-accent" />
                <div>
                  <p className="font-semibold">{getStatusLabel(event.status)}</p>
                  <p className="text-sm text-muted">
                    <time dateTime={event.date}>{formatDate(event.date)}</time>
                  </p>
                </div>
              </div>
            ))}
          </div>
          {app.interview && (
            <div className="mt-8 rounded-lg bg-accent-soft p-4 text-accent-soft-text">
              <h3 className="text-lg">Interview details</h3>
              <p className="mt-2">
                <time dateTime={app.interview.date}>{formatDate(app.interview.date)}</time> at{" "}
                {app.interview.time} · {app.interview.mode}
              </p>
              <p className="mt-1 text-sm">{app.interview.notes}</p>
            </div>
          )}
          {app.offer && (
            <div className="mt-5 rounded-lg border border-accent p-4">
              <h3 className="text-lg">Offer</h3>
              <p className="mt-2">
                {app.offer.role} · {app.offer.salaryTerms}
              </p>
              <p className="mt-1 text-sm">
                Start date:{" "}
                <time dateTime={app.offer.startDate}>{formatDate(app.offer.startDate)}</time>
              </p>
              <p className="mt-1 text-sm">Accommodation: {app.offer.accommodationTerms}</p>
            </div>
          )}
        </Card>
        <Card>
          <h2 className="text-xl">Actions</h2>
          {canTransition(app.status, "WITHDRAWN") ? (
            <Button
              variant="danger"
              className="mt-4"
              onClick={async () => {
                try {
                  await withdraw(app.id);
                  setMessage("Application withdrawn.");
                  await queryClient.invalidateQueries({ queryKey: ["application", app.id] });
                } catch (error) {
                  setMessage(error instanceof Error ? error.message : "Unable to withdraw.");
                }
              }}
            >
              Withdraw application
            </Button>
          ) : (
            <p className="mt-3 text-secondary">{unavailableMessage}</p>
          )}
          {message && (
            <p className="mt-4 text-sm text-secondary" role="status">
              {message}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
export default function ApplicationDetail() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <ApplicationView />
    </Suspense>
  );
}
