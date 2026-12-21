import Link from "next/link";

import { ArrowRight } from "lucide-react";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ModerationBadge } from "@/components/employer/moderation-badge";
import { ButtonLink, EmptyState } from "@/components/ui";
import type { EmployerVacancy } from "@/types";

const RECENT_VACANCY_LIMIT = 3;

type RecentVacanciesProps = {
  /** Includes draft and moderated vacancies owned by the active business. */
  vacancies: EmployerVacancy[];
};

/** Shows the three latest vacancies regardless of whether they are public. */
export function RecentVacancies({ vacancies }: RecentVacanciesProps) {
  const recent = [...vacancies]
    .sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt))
    .slice(0, RECENT_VACANCY_LIMIT);

  return (
    <section aria-labelledby="recent-vacancies">
      <div className="flex items-center justify-between gap-3 border-b-2 border-border">
        <h2 id="recent-vacancies" className="label-caps text-[11px]">
          Your jobs
        </h2>
        <ButtonLink
          href={EMPLOYER_ROUTES.jobs}
          prefetch={false}
          variant="ghost"
          className="text-[11px]"
        >
          All jobs <ArrowRight className="size-3" aria-hidden="true" />
        </ButtonLink>
      </div>
      {recent.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No jobs yet"
            message="Post your first job: it takes about five minutes."
            action={
              <ButtonLink href={EMPLOYER_ROUTES.newJob} prefetch={false}>
                Post a job
              </ButtonLink>
            }
          />
        </div>
      ) : (
        <ul data-reveal-children="">
          {recent.map((vacancy) => (
            <VacancyRow key={vacancy.id} vacancy={vacancy} />
          ))}
        </ul>
      )}
    </section>
  );
}

type VacancyRowProps = {
  /** Supplies the job's title, location, review status and applicant totals. */
  vacancy: EmployerVacancy;
};

/** Links to a vacancy with its review status and total applicants in a phone-friendly row. */
function VacancyRow({ vacancy }: VacancyRowProps) {
  const { id, title, location, moderationStatus, applicantCounts } = vacancy;
  const applicants = Object.values(applicantCounts).reduce((total, count) => total + count, 0);

  return (
    <li className="border-b border-border">
      <Link
        href={`${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(id)}`}
        prefetch={false}
        className={
          "group grid min-h-[85px] items-center gap-1.5 py-4 " +
          "sm:grid-cols-[minmax(0,4fr)_minmax(0,2fr)_minmax(0,1fr)] sm:gap-4"
        }
      >
        <div className="min-w-0">
          <h3 className="text-[22px] leading-tight wrap-anywhere group-hover:underline">
            {title || "Untitled job"}
          </h3>
          {location && <p className="mt-1 text-[13px] text-muted">{location}</p>}
        </div>
        <div className="[&>span]:leading-tight">
          <ModerationBadge status={moderationStatus} />
        </div>
        <span className="text-sm">
          {applicants === 1 ? "1 applicant" : `${applicants} applicants`}
        </span>
      </Link>
    </li>
  );
}
