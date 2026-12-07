"use client";

import Link from "next/link";
import { useAuth } from "@/services/auth";

import { ButtonLink, Card, ErrorState, Skeleton, StatusBadge } from "@/components/ui";
import {
  DashboardMetrics,
  RecentApplications,
  SavedVacancies,
} from "@/app/seeker/dashboard/dashboard-sections";
import { useDashboardData } from "@/app/seeker/dashboard/use-dashboard-data";
import { getProfileCompleteness } from "@/services/seeker";

export default function Dashboard() {
  const { user } = useAuth();
  const { applications, savedVacancies, error } = useDashboardData();

  if (error) {
    return <ErrorState onRetry={() => location.reload()} />;
  }
  if (!applications || !savedVacancies) {
    return (
      <div className="grid gap-5">
        <Skeleton className="h-36" />
        <Skeleton className="h-60" />
      </div>
    );
  }

  const firstName = user?.seekerProfile?.fullName.split(" ")[0] ?? "there";
  const completeness = getProfileCompleteness(user?.seekerProfile);
  const nextStep = completeness.missing[0];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div>
        <div className="rounded-xl border border-accent bg-accent-soft p-5 text-accent-soft-text">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-[.18em]">Active dashboard</p>
            <StatusBadge
              status={user?.activeRole === "seeker" ? "Job seeker" : (user?.activeRole ?? "Seeker")}
              tone="gold"
            />
          </div>
          <h1 className="mt-3 text-3xl">Welcome, {firstName}</h1>
          <p className="mt-2 text-base">
            {nextStep ? `Next step: ${nextStep.label}` : "Your profile is complete."}
          </p>
          <ButtonLink href={nextStep?.href ?? "/seeker/profile"} className="mt-4">
            {nextStep ? "Complete profile" : "View profile"}
          </ButtonLink>
        </div>
        <DashboardMetrics applications={applications} savedVacancies={savedVacancies} />
        <RecentApplications applications={applications} />
        <SavedVacancies vacancies={savedVacancies} />
      </div>
      <Card className="h-fit">
        <h2 className="text-xl">Stay safe</h2>
        <p className="mt-3 text-secondary">
          No upfront fees are ever required. Confirm accommodation terms before moving and report
          suspicious listings.
        </p>
        <div className="mt-5 grid gap-3 text-sm">
          <Link href="/safety" className="underline">
            Safety tips
          </Link>
          <Link href="/terms" className="underline">
            Terms
          </Link>
          <Link href="/privacy" className="underline">
            Privacy
          </Link>
        </div>
      </Card>
    </div>
  );
}
