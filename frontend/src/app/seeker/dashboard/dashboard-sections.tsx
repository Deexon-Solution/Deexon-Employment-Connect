"use client";

import Link from "next/link";

import { CountUp } from "@/components/motion";
import { ApplicationRow } from "@/components/applications/application-row";
import { ButtonLink, EmptyState } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import type { Application, Vacancy } from "@/types";

type AttentionItem = { label: string; href: string };

export function NeedsAttention({ items }: { items: AttentionItem[] }) {
  return (
    <section className="rounded-[26px] border border-border/70 bg-white p-6 shadow-card">
      <h2 className="font-display text-[28px] leading-none">Needs your attention</h2>
      {items.length ? (
        <ul data-reveal-children="" className="mt-4 divide-y divide-border">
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
    <section
      data-reveal="right"
      className="on-dark relative flex min-h-48 flex-col items-start justify-between overflow-hidden rounded-[26px] bg-card p-6 text-on-dark"
    >
      <div>
        <p className="label-caps text-[11px] font-semibold text-on-dark-muted">Your matches</p>
        <p className="mt-2 font-display text-[40px] leading-none text-on-dark">
          {count} new {count === 1 ? "match" : "matches"}
        </p>
        <p aria-hidden="true" className="mt-1 script-accent text-3xl text-[#d9c3a0]">
          waiting for you
        </p>
      </div>
      <Link
        href="/seeker/jobs"
        className="inline-flex min-h-11 items-center rounded-full bg-surface-raised px-5 text-sm font-semibold text-ink"
      >
        See matches →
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
        At a glance
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat, index) => (
          <Link
            href={stat.href}
            key={stat.label}
            data-reveal=""
            className={cn(
              "flex flex-col justify-between gap-4 rounded-[24px] border px-[22px] py-5 shadow-card",
              "hover-lift",
              // The first tile is dark, like the dashboard reference's summary card.
              index === 0
                ? "on-dark border-transparent bg-ink text-on-dark"
                : "border-border/70 bg-white",
            )}
          >
            <CountUp value={stat.count} className="font-display text-[48px] leading-none" />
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
        <h2 className="font-display text-[28px] leading-none">Recent applications</h2>
        <Link
          href="/seeker/applications"
          className="label-caps text-[11px] font-semibold hover:underline"
        >
          ALL APPLICATIONS →
        </Link>
      </div>
      {recent.length ? (
        <div data-reveal-children="" className="border-t border-border">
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
