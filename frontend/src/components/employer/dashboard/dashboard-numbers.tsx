import Link from "next/link";

import { CountUp } from "@/components/motion";
import { cn } from "@/components/ui/cn";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import type { EmployerDashboard } from "@/types";

const STATS = [
  { count: "liveJobs", label: "Live jobs", href: `${EMPLOYER_ROUTES.jobs}?status=LIVE` },
  { count: "inReview", label: "In review", href: `${EMPLOYER_ROUTES.jobs}?status=PENDING_REVIEW` },
  {
    count: "newApplicants",
    label: "New applicants",
    href: `${EMPLOYER_ROUTES.applicants}?stage=NEW`,
  },
  {
    count: "interviewsThisWeek",
    label: "Interviews this week",
    href: EMPLOYER_ROUTES.interviews,
  },
  { count: "offersWaiting", label: "Offers waiting", href: EMPLOYER_ROUTES.offers },
  {
    count: "placementsToConfirm",
    label: "Placements to confirm",
    href: EMPLOYER_ROUTES.placements,
  },
] satisfies { count: keyof EmployerDashboard["counts"]; label: string; href: string }[];

type DashboardNumbersProps = {
  /** Supplies service totals, including zero for lists with no activity. */
  counts: EmployerDashboard["counts"];
};

/** Links all six totals to the relevant hiring lists or filtered views. */
export function DashboardNumbers({ counts }: DashboardNumbersProps) {
  return (
    <section aria-labelledby="dashboard-numbers" className="grid gap-3">
      <h2 id="dashboard-numbers" className="label-caps text-[11px]">
        At a glance
      </h2>
      <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-6">
        {STATS.map(({ count, label, href }, index) => (
          <li key={count} className="min-w-0">
            <Link
              href={href}
              prefetch={false}
              data-reveal=""
              className={cn(
                "grid h-full content-start gap-2 rounded-[24px] border px-[22px] py-5 shadow-card",
                "hover-lift",
                // The first tile is dark, like the dashboard reference's summary card.
                index === 0
                  ? "on-dark border-transparent bg-ink text-on-dark"
                  : "border-border/70 bg-surface-raised",
              )}
            >
              <CountUp value={counts[count]} className="font-display text-5xl leading-none" />
              <span
                className={cn(
                  "label-caps text-[11px] leading-tight",
                  index === 0 ? "text-on-dark-muted" : "text-secondary",
                )}
              >
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
