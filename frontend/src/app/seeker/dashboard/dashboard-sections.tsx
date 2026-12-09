"use client";

import Link from "next/link";

import { ApplicationRow } from "@/components/applications/application-row";
import { ButtonLink, EmptyState } from "@/components/ui";
import type { Application, Vacancy } from "@/types";

type AttentionItem = { label: string; href: string };

export function NeedsAttention({ items }: { items: AttentionItem[] }) {
  return (
    <section className="border border-border bg-white p-5">
      <h2 className="font-display text-[28px] uppercase leading-none">Needs your attention</h2>
      {items.length ? (
        <ul className="mt-4 divide-y divide-border">
          {items.map((item, index) => (
            <li key={`${item.href}-${index}`}>
              <Link
                href={item.href}
                className="flex min-h-14 items-center justify-between gap-4 py-3 text-sm hover:bg-surface"
              >
                <span>{item.label}</span>
                <span className="label-caps shrink-0 text-[11px] font-semibold">OPEN →</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-secondary">Nothing needs you right now.</p>
      )}
    </section>
  );
}

export function MatchCard({ count }: { count: number }) {
  return (
    <section className="relative flex min-h-48 flex-col items-start justify-between overflow-hidden bg-card p-6 text-on-dark">
      <div>
        <p className="label-caps text-[11px] font-semibold text-accent">YOUR MATCHES</p>
        <p className="mt-2 font-display text-[40px] leading-none text-on-dark">
          {count} NEW {count === 1 ? "MATCH" : "MATCHES"}
        </p>
        <p aria-hidden="true" className="mt-3 font-script text-3xl text-accent">
          waiting for you
        </p>
      </div>
      <Link href="/seeker/jobs" className="text-[12px] font-semibold tracking-[.12em] text-accent">
        SEE MATCHES →
      </Link>
    </section>
  );
}

export function DashboardStats({
  applications,
  savedVacancies,
}: {
  applications: Application[];
  savedVacancies: Vacancy[];
}) {
  const activeStatuses = ["REJECTED", "WITHDRAWN", "OFFER_DECLINED", "PLACEMENT"];
  const stats = [
    {
      label: "Active applications",
      count: applications.filter((application) => !activeStatuses.includes(application.status))
        .length,
      href: "/seeker/applications?tab=active",
    },
    {
      label: "Interviews",
      count: applications.filter((application) =>
        ["INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED"].includes(application.status),
      ).length,
      href: "/seeker/applications?tab=interviews",
    },
    {
      label: "Offers",
      count: applications.filter((application) => application.status === "OFFER").length,
      href: "/seeker/applications?tab=offers",
    },
    { label: "Saved jobs", count: savedVacancies.length, href: "/seeker/jobs?tab=saved" },
  ];

  return (
    <section>
      <h2 className="mb-4 font-body label-caps text-[11px] font-bold tracking-[.14em]">
        AT A GLANCE
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => (
          <Link
            href={stat.href}
            key={stat.label}
            className="flex flex-col justify-between gap-4 border border-border bg-white px-[22px] py-5 hover:bg-surface"
          >
            <span className="font-display text-[48px] leading-none">{stat.count}</span>
            <span className="label-caps text-[10px] font-semibold">{stat.label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function RecentApplications({ applications }: { applications: Application[] }) {
  const recent = [...applications]
    .sort((a, b) => Date.parse(b.appliedAt) - Date.parse(a.appliedAt))
    .slice(0, 4);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-[28px] uppercase leading-none">Recent applications</h2>
        <Link
          href="/seeker/applications"
          className="label-caps text-[11px] font-semibold hover:underline"
        >
          ALL APPLICATIONS →
        </Link>
      </div>
      {recent.length ? (
        <div className="border-t border-border">
          {recent.map((application) => (
            <ApplicationRow application={application} key={application.id} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No applications yet"
          action={<ButtonLink href="/seeker/jobs">FIND JOBS</ButtonLink>}
        />
      )}
    </section>
  );
}
