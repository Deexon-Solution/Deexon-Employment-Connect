"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import Image from "next/image";

import { Skeleton, VerifiedMark } from "@/components/ui";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import { parsePayTerms } from "@/lib/pay";
import { closingLabel, postedLabel, stayTag } from "@/lib/vacancy-labels";
import type { Employer, Vacancy } from "@/types";
import { useNow } from "@/hooks/use-now";
import { cardToneFor, workPhotoFor } from "@/lib/work-photos";

type VacancyCardProps = {
  vacancy: Vacancy;
  reasons?: string[];
  onOpen?: (vacancy: Vacancy) => void;
  href?: string;
};

const cardClassName = cn(
  "group flex h-full w-full flex-col overflow-hidden rounded-[26px] border border-border/60 p-2 text-left",
  "shadow-card transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_rgb(21_20_19/0.12)]",
  "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-ink focus-visible:outline-offset-[3px]",
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
);

/** Small white label over the card photo. */
function PhotoTag({
  children,
  isAlert = false,
  className,
}: {
  children: string;
  isAlert?: boolean;
  className?: string;
}) {
  return (
    <span
      title={children}
      className={cn(
        "rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[.08em] backdrop-blur",
        isAlert ? "text-danger" : "text-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Renders the business's uploaded photo, or a work photo that fits the job. */
function CardPhoto({ vacancy, employer }: { vacancy: Vacancy; employer: Employer }) {
  const photo = employer.logoUrl
    ? { src: employer.logoUrl, alt: `${employer.name} photo` }
    : workPhotoFor({ id: vacancy.id, title: vacancy.title, category: vacancy.category });
  return (
    <span className="relative block aspect-[16/10] overflow-hidden rounded-[20px] bg-surface-sunken">
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
      />
    </span>
  );
}

/** Renders the business name with its first letters and verified tick. */
function EmployerLine({ employer }: { employer: Employer }) {
  const initials = employer.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("");
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-white">
        {initials}
      </span>
      <span className="truncate text-[13px] font-semibold text-secondary">{employer.name}</span>
      {employer.verificationStatus === "VERIFIED" && <VerifiedMark size={15} />}
    </span>
  );
}

export function VacancyCard({ vacancy, onOpen, href }: VacancyCardProps) {
  const pathname = usePathname() ?? "/vacancies";
  const now = useNow();
  const employer: Employer = vacancy.employer ?? {
    id: vacancy.employerId,
    name: "",
    description: "",
    location: "",
    verificationStatus: "PENDING",
    averageRating: 0,
    reviewCount: 0,
  };
  const closing = now === null ? null : closingLabel(vacancy.closingDate, vacancy.status, now);
  const isClosed = closing?.tone === "closed" || vacancy.status === "CLOSED";
  const topRightLabel = isClosed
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
    <div
      data-reveal=""
      className={cn(cardClassName, cardToneFor(vacancy.id), isClosed && "opacity-75")}
    >
      <span className="relative block">
        <CardPhoto vacancy={vacancy} employer={employer} />
        <span className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <PhotoTag className="min-w-0 truncate">{`${vacancy.location} · ${vacancy.jobType}`}</PhotoTag>
          <PhotoTag isAlert={closing?.tone === "soon" || isClosed} className="shrink-0">
            {topRightLabel}
          </PhotoTag>
        </span>
      </span>
      <span className="flex flex-1 flex-col gap-3 px-3 pb-3 pt-4">
        <EmployerLine employer={employer} />
        <span className="text-[19px] font-bold leading-snug tracking-[-0.01em] text-ink">
          {vacancy.title}
        </span>
        <span className="mt-auto flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-ink/10 pt-3">
          <span className="whitespace-nowrap text-[15px] font-bold text-ink" title={payTitle}>
            {pay.amount}
            <span className="font-medium text-muted"> / {pay.period}</span>
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-bold tracking-[.08em]",
              stay === "NO ROOM" ? "bg-ink/5 text-muted" : "bg-accent-soft text-accent-soft-text",
            )}
          >
            {stay}
          </span>
        </span>
      </span>
    </div>
  );

  return onOpen ? (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`${vacancy.title}, ${employer.name}`}
      className="block h-full w-full text-left"
      onClick={() => onOpen(vacancy)}
    >
      {content}
    </button>
  ) : (
    <Link
      href={href ?? detailHref}
      aria-label={`${vacancy.title}, ${employer.name}`}
      className="block h-full w-full"
    >
      {content}
    </Link>
  );
}

export function VacancyCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 rounded-[26px] border border-border/60 bg-surface-raised p-2"
    >
      <Skeleton className="aspect-[16/10] w-full rounded-[20px]" />
      <div className="flex flex-col gap-3 px-3 pb-3 pt-1">
        <Skeleton className="h-[14px] w-[45%]" />
        <Skeleton className="h-[22px] w-[80%]" />
        <Skeleton className="h-[14px] w-[35%]" />
      </div>
    </div>
  );
}
