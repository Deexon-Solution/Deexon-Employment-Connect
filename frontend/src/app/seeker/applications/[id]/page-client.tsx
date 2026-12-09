"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApplicationSteps } from "@/components/applications/application-steps";
import { InterviewCard } from "@/components/applications/interview-card";
import { OfferCard } from "@/components/applications/offer-card";
import {
  Breadcrumb,
  Button,
  ErrorState,
  Modal,
  NotFoundState,
  Skeleton,
  StatusBadge,
  Toast,
} from "@/components/ui";
import { VerifiedMark } from "@/components/ui/verified-mark";
import { accommodationRows } from "@/lib/vacancy-labels";
import { parsePayTerms } from "@/lib/pay";
import { canTransition } from "@/lib/status-transitions";
import { isNotFoundError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import { getApplication, withdraw } from "@/services/seeker";

function ApplicationView() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [success, setSuccess] = useState("");
  const applicationQuery = useQuery({
    queryKey: ["application", id],
    queryFn: () => getApplication(id),
  });
  const withdrawMutation = useMutation({
    mutationFn: () => withdraw(id),
    onSuccess: async () => {
      setWithdrawOpen(false);
      setSuccess("Application withdrawn.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["application", id] }),
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
      ]);
    },
  });

  if (applicationQuery.isPending) return <Skeleton className="h-96" />;
  if (applicationQuery.isError) {
    return isNotFoundError(applicationQuery.error) ? (
      <NotFoundState
        title="Application not found"
        message="This application does not exist or is no longer available."
        href="/seeker/applications"
        actionLabel="Back to applications"
      />
    ) : (
      <ErrorState onRetry={() => void applicationQuery.refetch()} />
    );
  }

  const application = applicationQuery.data;
  const vacancy = application.vacancy;
  const employer = vacancy?.employer;
  const title = vacancy?.title ?? "Job unavailable";
  const history = [...application.statusHistory].sort(
    (a, b) => Date.parse(b.date) - Date.parse(a.date),
  );
  const accommodation = vacancy ? accommodationRows(vacancy.accommodation) : [];

  return (
    <div className="grid gap-6">
      <Breadcrumb
        items={[{ label: "Applications", href: "/seeker/applications" }, { label: title }]}
      />
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <h1 className="font-display text-[44px] uppercase leading-[.95] sm:text-[56px]">
            {title}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-secondary">
            {employer?.name ?? "Employer unavailable"}
            {employer?.verificationStatus === "VERIFIED" && <VerifiedMark />}
            {vacancy?.location && <span>· {vacancy.location}</span>}
          </p>
        </div>
        <StatusBadge status={application.status} />
      </header>

      <div className="grid items-start gap-6 min-[960px]:grid-cols-[minmax(0,1fr)_340px]">
        <main className="grid min-w-0 gap-6">
          <ApplicationSteps application={application} />
          {application.interview && <InterviewCard application={application} />}
          {application.offer && (
            <section className="grid gap-4">
              <h2 className="font-body label-caps text-[11px] font-bold tracking-[.14em]">OFFER</h2>
              <OfferCard application={application} />
            </section>
          )}
          <section className="border-t border-border pt-4">
            <h2 className="font-body label-caps text-[11px] font-bold tracking-[.14em]">
              STATUS HISTORY
            </h2>
            <ol className="mt-4 grid gap-4">
              {history.map((event) => (
                <li
                  key={`${event.status}-${event.date}`}
                  className="flex flex-wrap justify-between gap-2 border-b border-border pb-3 text-sm"
                >
                  <div>
                    <p className="font-semibold">{event.status.replaceAll("_", " ")}</p>
                    {event.note && <p className="mt-1 text-secondary">{event.note}</p>}
                  </div>
                  <time dateTime={event.date} className="text-secondary">
                    {formatDate(event.date)}
                  </time>
                </li>
              ))}
            </ol>
          </section>
          {vacancy && (
            <section className="border-t border-border pt-4">
              <h2 className="font-body label-caps text-[11px] font-bold tracking-[.14em]">
                JOB SUMMARY
              </h2>
              <dl className="mt-4 divide-y divide-border border-y border-border">
                <SummaryRow label="Salary terms" value={payTerms(vacancy.salaryTerms)} />
                <SummaryRow label="Job type" value={vacancy.jobType} />
                {accommodation.map((row) => (
                  <SummaryRow key={row.label} label={row.label} value={row.value} />
                ))}
                {!vacancy.accommodation.provided && (
                  <SummaryRow label="Accommodation" value="Not provided" />
                )}
              </dl>
              <Link
                href={`/seeker/jobs/${vacancy.slug}`}
                className="mt-4 inline-flex min-h-11 items-center label-caps text-[11px] font-semibold underline"
              >
                VIEW JOB →
              </Link>
            </section>
          )}
        </main>

        <aside className="border border-ink bg-white p-[22px]">
          <h2 className="font-body label-caps text-[11px] font-bold tracking-[.14em]">
            APPLICATION DETAILS
          </h2>
          <dl className="mt-4 grid gap-4 text-sm">
            <SummaryRow label="Applied" value={formatDate(application.appliedAt)} />
            <SummaryRow label="Last update" value={formatDate(application.updatedAt)} />
          </dl>
          {canTransition(application.status, "WITHDRAWN") && (
            <Button
              type="button"
              variant="danger"
              className="mt-6 w-full"
              onClick={() => setWithdrawOpen(true)}
            >
              WITHDRAW APPLICATION
            </Button>
          )}
        </aside>
      </div>

      <Toast message={success} onDismiss={() => setSuccess("")} />
      <Toast
        tone="error"
        message={
          withdrawMutation.isError
            ? withdrawMutation.error instanceof Error
              ? withdrawMutation.error.message
              : "Unable to withdraw your application."
            : undefined
        }
      />
      <Modal
        open={withdrawOpen}
        title={`Withdraw your application for ${title}?`}
        onClose={() => setWithdrawOpen(false)}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setWithdrawOpen(false)}>
              KEEP APPLICATION
            </Button>
            <Button
              type="button"
              variant="danger-solid"
              loading={withdrawMutation.isPending}
              onClick={() => withdrawMutation.mutate()}
            >
              WITHDRAW
            </Button>
          </>
        }
      >
        <p className="m-0 text-sm text-secondary">You can apply again while the job is open.</p>
      </Modal>
    </div>
  );
}

function payTerms(salaryTerms: string) {
  const pay = parsePayTerms(salaryTerms);
  return `${pay.amount} / ${pay.period}${pay.note ? ` · ${pay.note}` : ""}`;
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-2 py-3">
      <dt className="text-secondary">{label}</dt>
      <dd className="m-0 text-right font-semibold">{value}</dd>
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
