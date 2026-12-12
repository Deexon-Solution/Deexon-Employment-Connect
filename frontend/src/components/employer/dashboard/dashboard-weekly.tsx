import { ArrowRight } from "lucide-react";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ButtonLink, Card } from "@/components/ui";

type DashboardWeeklyProps = {
  /** Counts distinct applicants since the start of the current week. */
  applicants: number;
};

/** Highlights this week's applicants apart from the all-time new-applicant count. */
export function DashboardWeekly({ applicants }: DashboardWeeklyProps) {
  return (
    <Card tone="dark" className="min-w-0 px-7 pt-7 pb-3">
      <h2 className="label-caps text-[11px] leading-normal text-accent">This week</h2>
      <p className="mt-3 font-display text-[40px] leading-none uppercase">
        {applicants === 1 ? "1 person applied" : `${applicants} people applied`}
      </p>
      <p className="script-accent mt-1 ml-auto w-fit -rotate-6 text-right text-[42px]">
        to work with you
      </p>
      <ButtonLink
        href={EMPLOYER_ROUTES.applicants}
        prefetch={false}
        variant="ghost"
        className="mt-3 text-accent!"
      >
        Review applicants <ArrowRight className="size-3.5" aria-hidden="true" />
      </ButtonLink>
    </Card>
  );
}
