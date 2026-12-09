"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Skeleton } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import { parsePayTerms } from "@/lib/pay";
import { closingLabel, postedLabel, stayTag } from "@/lib/vacancy-labels";
import { getEmployer } from "@/services/seeker";
import type { Vacancy } from "@/types";
import { useNow } from "@/hooks/use-now";

type VacancyCardProps = {
  vacancy: Vacancy;
  reasons?: string[];
  onOpen?: (vacancy: Vacancy) => void;
  href?: string;
};

const cardClassName = cn(
  "flex w-full flex-col justify-between overflow-hidden bg-card p-6 text-left text-on-dark on-dark shadow-card",
  "aspect-[1.6] transition-transform duration-200 ease-out hover:-translate-y-[3px]",
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-accent focus-visible:outline-offset-[3px]",
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  "max-[639px]:aspect-auto max-[639px]:gap-[22px]",
);

export function VacancyCard({ vacancy, onOpen, href }: VacancyCardProps) {
  const pathname = usePathname() ?? "/vacancies";
  const now = useNow();
  const employer = getEmployer(vacancy.employerId);
  const closing = now === null ? null : closingLabel(vacancy.closingDate, vacancy.status, now);
  const closed = closing?.tone === "closed" || vacancy.status === "CLOSED";
  const topRightLabel = closed
    ? "CLOSED"
    : closing?.tone === "soon"
      ? closing.text
      : now
        ? postedLabel(vacancy.postedDate, now)
        : formatDate(vacancy.postedDate);
  const stay = stayTag(vacancy.accommodation);
  const pay = parsePayTerms(vacancy.salaryTerms);
  const payTitle = `${pay.amount} / ${pay.period}${pay.note ? ` · ${pay.note}` : ""}`;
  const detailHref = pathname.startsWith("/seeker/")
    ? `/seeker/jobs/${vacancy.slug}`
    : `/vacancies/${vacancy.slug}`;

  const content = (
    <div className={cardClassName}>
      <div className="flex min-w-0 justify-between gap-3 text-[11px] font-semibold uppercase tracking-[.16em] text-on-dark-muted">
        <span className="min-w-0 leading-snug">
          {vacancy.location} · {vacancy.jobType}
        </span>
        <span className={cn("shrink-0 leading-snug", closing?.tone === "soon" && "text-accent")}>
          {topRightLabel}
        </span>
      </div>
      <div className="flex flex-col">
        <span
          className={cn(
            "font-display text-[36px] uppercase leading-none max-[639px]:text-[32px]",
            closed && "opacity-70",
          )}
        >
          {vacancy.title}
        </span>
        <span
          aria-hidden="true"
          className="mt-[-2px] mr-1.5 max-w-full self-end overflow-hidden text-ellipsis whitespace-nowrap font-script text-[40px] leading-none text-accent [transform:rotate(-6deg)]"
        >
          {employer.name}
        </span>
      </div>
      <div
        className={cn(
          "flex min-w-0 items-end justify-between gap-3 border-t border-line-dark pt-[14px]",
          closed && "opacity-70",
        )}
      >
        <span className="line-clamp-2 min-w-0 flex-1 text-base font-semibold" title={payTitle}>
          {pay.amount} / {pay.period}
        </span>
        {pay.note && (
          <span className="shrink-0 whitespace-nowrap text-base font-semibold text-on-dark-muted max-[639px]:hidden">
            · {pay.note}
          </span>
        )}
        <span
          className={cn(
            "shrink-0 whitespace-nowrap text-[11px] font-semibold tracking-[.14em]",
            stay === "NO ROOM" ? "text-on-dark-muted" : "text-accent",
          )}
        >
          {stay}
        </span>
      </div>
    </div>
  );

  return onOpen ? (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${vacancy.title}, ${employer.name}`}
      className="block w-full text-left"
      onClick={() => onOpen(vacancy)}
    >
      {content}
    </button>
  ) : (
    <Link
      href={href ?? detailHref}
      aria-label={`${vacancy.title}, ${employer.name}`}
      className="block w-full"
    >
      {content}
    </Link>
  );
}

export function VacancyCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[1.6] flex-col justify-between bg-card p-6 max-[639px]:aspect-auto max-[639px]:gap-[22px]"
    >
      <Skeleton tone="dark" className="h-[10px] w-[40%]" />
      <div className="flex flex-col gap-2">
        <Skeleton tone="dark" className="h-[26px] w-[80%]" />
        <Skeleton tone="dark" className="h-[26px] w-[55%]" />
      </div>
      <div className="flex justify-between border-t border-line-dark pt-3">
        <Skeleton tone="dark" className="h-[14px] w-[35%]" />
        <Skeleton tone="dark" className="h-[10px] w-[25%]" />
      </div>
    </div>
  );
}
