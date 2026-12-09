"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { OfferCard } from "@/components/applications/offer-card";
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  Modal,
  PageHeader,
  Skeleton,
  StatusBadge,
  Toast,
} from "@/components/ui";
import { formatDate } from "@/lib/format";
import { confirmPlacement, listApplications } from "@/services/seeker";
import type { Application } from "@/types";

export default function Offers() {
  const query = useQuery({ queryKey: ["applications"], queryFn: listApplications });
  if (query.isPending) return <Skeleton className="h-80" />;
  if (query.isError) return <ErrorState onRetry={() => void query.refetch()} />;

  const applications = query.data ?? [];
  const waiting = applications.filter((application) => application.status === "OFFER");
  const placements = applications.filter((application) => application.status === "PLACEMENT");

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="NEARLY THERE" title="OFFERS" />
      <section className="grid gap-4">
        <h2 className="font-body label-caps text-[11px] font-bold tracking-[.14em]">
          WAITING FOR YOUR ANSWER
        </h2>
        {waiting.length ? (
          waiting.map((application) => (
            <Card key={application.id} className="grid gap-4">
              <JobHeading application={application} />
              <OfferCard application={application} />
            </Card>
          ))
        ) : (
          <p className="text-sm text-secondary">No offers are waiting for your answer.</p>
        )}
      </section>

      <section className="grid gap-4">
        <h2 className="font-body label-caps text-[11px] font-bold tracking-[.14em]">PLACEMENTS</h2>
        {placements.map((application) => (
          <PlacementCard application={application} key={application.id} />
        ))}
        {!placements.length && <p className="text-sm text-secondary">No placements yet.</p>}
      </section>

      {!waiting.length && !placements.length && (
        <EmptyState
          title="NO OFFERS YET"
          message="When an employer makes you an offer, it appears here."
          action={<ButtonLink href="/seeker/applications">SEE APPLICATIONS</ButtonLink>}
        />
      )}
    </div>
  );
}

function JobHeading({ application }: { application: Application }) {
  const vacancy = application.vacancy;
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h3 className="font-display text-[24px] uppercase leading-tight">
          {vacancy?.title ?? "Job unavailable"}
        </h3>
        <p className="mt-1 text-sm text-secondary">
          {vacancy?.employer?.name ?? "Employer unavailable"}
          {vacancy?.location && ` · ${vacancy.location}`}
        </p>
      </div>
      <StatusBadge status={application.status} />
    </div>
  );
}

function PlacementCard({ application }: { application: Application }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [success, setSuccess] = useState("");
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => confirmPlacement(application.id),
    onSuccess: async () => {
      setConfirmOpen(false);
      setSuccess("Your placement confirmation was recorded.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
        queryClient.invalidateQueries({ queryKey: ["application", application.id] }),
      ]);
    },
  });
  const employer = application.vacancy?.employer?.name ?? "the employer";
  const offer = application.offer;
  const placement = application.placement;
  const confirmationState =
    placement?.confirmed && placement.confirmedAt
      ? `Confirmed on ${formatDate(placement.confirmedAt)}`
      : placement?.confirmed
        ? `Waiting for ${employer} to confirm`
        : "Waiting for you to confirm you started";

  return (
    <Card className="grid gap-4">
      <JobHeading application={application} />
      {offer && (
        <p className="text-sm text-secondary">
          Start date: <time dateTime={offer.startDate}>{formatDate(offer.startDate)}</time>
        </p>
      )}
      <p className="text-sm font-semibold">{confirmationState}</p>
      {placement?.confirmed && placement.confirmedAt ? (
        <Link
          href="/seeker/reviews"
          className="inline-flex min-h-11 items-center label-caps text-[11px] font-semibold underline"
        >
          REVIEW {employer.toUpperCase()} →
        </Link>
      ) : !placement?.confirmed ? (
        <Button type="button" onClick={() => setConfirmOpen(true)}>
          CONFIRM I STARTED
        </Button>
      ) : null}
      <Toast
        tone="error"
        message={
          mutation.isError
            ? mutation.error instanceof Error
              ? mutation.error.message
              : "Unable to confirm this placement."
            : undefined
        }
      />
      <Toast message={success} onDismiss={() => setSuccess("")} />
      <Modal
        open={confirmOpen}
        title="Confirm you started?"
        onClose={() => setConfirmOpen(false)}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)}>
              CANCEL
            </Button>
            <Button type="button" loading={mutation.isPending} onClick={() => mutation.mutate()}>
              CONFIRM I STARTED
            </Button>
          </>
        }
      >
        <p className="m-0 text-sm text-secondary">
          Confirm you started work as {offer?.role ?? application.vacancy?.title ?? "this role"} on{" "}
          {formatDate(offer?.startDate)}? This is a record, not a payment.
        </p>
      </Modal>
    </Card>
  );
}
