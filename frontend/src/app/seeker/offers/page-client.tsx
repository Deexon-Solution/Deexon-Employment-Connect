"use client";
import { useCallback, useEffect, useState } from "react";
import { acceptOffer, declineOffer, listApplications } from "@/services/seeker";
import { Button, Card, EmptyState, ErrorState, Skeleton, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/format";
import type { Application } from "@/types";

export default function Offers() {
  const [apps, setApps] = useState<Application[]>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(false);
  const load = useCallback(() => {
    return listApplications()
      .then((next) => {
        setApps(next);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  if (loadError) {
    return <ErrorState onRetry={load} />;
  }
  if (!apps) {
    return <Skeleton className="h-80" />;
  }
  const offers = apps.filter((item) => ["OFFER", "PLACEMENT"].includes(item.status));
  async function accept(id: string) {
    try {
      await acceptOffer(id);
      setMessage("Offer accepted. Waiting for employer confirmation.");
      setError("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to accept this offer.");
      setMessage("");
    }
  }
  async function decline(id: string) {
    try {
      await declineOffer(id);
      setMessage("Offer declined.");
      setError("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to decline this offer.");
      setMessage("");
    }
  }
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[.18em] text-accent-text">
        Offers and placements
      </p>
      <h1 className="mt-3 text-4xl">Agreed terms</h1>
      <p className="mt-3 text-secondary">
        This records agreed terms only. No payment is made or handled on this platform.
      </p>
      <div className="mt-8 grid gap-5">
        {offers.length ? (
          offers.map((app) => (
            <Card key={app.id}>
              <div className="flex justify-between gap-4">
                <h2 className="text-xl">{app.offer?.role}</h2>
                <StatusBadge status={app.status} />
              </div>
              <p className="mt-3">{app.offer?.salaryTerms}</p>
              <p className="mt-2 text-sm text-secondary">
                Start date:{" "}
                <time dateTime={app.offer?.startDate}>{formatDate(app.offer?.startDate)}</time>
              </p>
              <p className="mt-2 text-sm text-secondary">
                Accommodation: {app.offer?.accommodationTerms}
              </p>
              {app.status === "OFFER" && (
                <div className="mt-5 flex gap-3">
                  <Button onClick={() => void accept(app.id)}>Accept</Button>
                  <Button variant="outline" onClick={() => void decline(app.id)}>
                    Decline
                  </Button>
                </div>
              )}
              {app.status === "PLACEMENT" && (
                <p className="mt-4 text-sm text-success">Waiting for employer confirmation.</p>
              )}
            </Card>
          ))
        ) : (
          <EmptyState title="No offers yet" />
        )}
      </div>
      {message && (
        <p className="mt-4 text-sm text-success" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-4 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
