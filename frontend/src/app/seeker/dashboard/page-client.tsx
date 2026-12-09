"use client";

import Link from "next/link";

import { Note, PageHeader, ErrorState, Skeleton } from "@/components/ui";
import {
  DashboardStats,
  MatchCard,
  NeedsAttention,
  RecentApplications,
} from "./dashboard-sections";
import { useDashboardData } from "./use-dashboard-data";
import { useAuth } from "@/services/auth";
import { getProfileCompleteness } from "@/services/seeker";
import { formatDate } from "@/lib/format";
import type { Application } from "@/types";

function isInterviewSoon(application: Application) {
  if (!application.interview) return false;
  const date = new Date(`${application.interview.date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekFromNow = new Date(today);
  weekFromNow.setDate(weekFromNow.getDate() + 7);
  return date >= today && date <= weekFromNow;
}

export default function Dashboard() {
  const { user } = useAuth();
  const data = useDashboardData(user?.id);

  if (data.error) {
    return <ErrorState onRetry={() => void data.refetch()} />;
  }
  if (
    data.isPending ||
    !data.applications ||
    !data.savedVacancies ||
    data.unreadCount === undefined ||
    data.matchCount === undefined
  ) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-24" />
        <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
          <Skeleton className="h-64" />
          <Skeleton className="h-48" />
        </div>
        <Skeleton className="h-56" />
      </div>
    );
  }

  const firstName = user?.seekerProfile?.fullName.split(" ")[0] ?? "THERE";
  const completeness = getProfileCompleteness(user?.seekerProfile);
  const attention: { label: string; href: string }[] = [];

  data.applications
    .filter((application) => application.status === "OFFER")
    .forEach((application) => {
      attention.push({
        label: `Offer waiting for your answer: ${application.vacancy?.title ?? "Job"}`,
        href: `/seeker/applications/${application.id}`,
      });
    });
  data.applications.filter(isInterviewSoon).forEach((application) => {
    const interview = application.interview!;
    attention.push({
      label: `Interview ${formatDate(interview.date)} at ${interview.time}: ${application.vacancy?.title ?? "Job"}`,
      href: `/seeker/applications/${application.id}`,
    });
  });
  data.applications
    .filter(
      (application) => application.status === "PLACEMENT" && !application.placement?.confirmed,
    )
    .forEach((application) => {
      attention.push({
        label: `Confirm that you started: ${application.vacancy?.title ?? "Job"}`,
        href: `/seeker/applications/${application.id}`,
      });
    });
  if (completeness.percent < 100) {
    attention.push({
      label: `Your profile is ${completeness.percent}% complete: add ${completeness.missing[0]?.label ?? "profile details"}`,
      href: completeness.percent < 60 ? "/seeker/welcome" : "/seeker/profile",
    });
  }
  if (data.unreadCount > 0) {
    attention.push({
      label: `${data.unreadCount} unread notification${data.unreadCount === 1 ? "" : "s"}`,
      href: "/seeker/notifications",
    });
  }

  return (
    <div className="grid gap-8">
      <PageHeader eyebrow="WELCOME BACK" title={firstName.toUpperCase()} />
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <NeedsAttention items={attention} />
        <MatchCard count={data.matchCount} />
      </div>
      <DashboardStats applications={data.applications} savedVacancies={data.savedVacancies} />
      <RecentApplications applications={data.applications} />
      <Note>
        <strong>Never pay to apply.</strong> No real employer asks for money to apply, train or get
        a room.{" "}
        <Link href="/safety" className="label-caps text-[11px] font-semibold underline">
          SAFETY TIPS
        </Link>
      </Note>
    </div>
  );
}
