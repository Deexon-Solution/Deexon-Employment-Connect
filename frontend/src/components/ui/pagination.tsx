"use client";

import Link from "next/link";

import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  page: number;
  pageCount: number;
} & (
  | { hrefFor: (page: number) => string; onPageChange?: never }
  | { onPageChange: (page: number) => void; hrefFor?: never }
);

/** Use to move through a large result set while preserving the current query. */
export function Pagination({ page, pageCount, hrefFor, onPageChange }: PaginationProps) {
  const canPrevious = page > 1;
  const canNext = page < pageCount;
  const baseClass = "grid size-11 shrink-0 place-items-center border border-border text-ink";

  function pageControl(target: number, label: string) {
    return hrefFor ? (
      <Link href={hrefFor(target)} aria-label={label} className={baseClass}>
        {target}
      </Link>
    ) : (
      <button
        type="button"
        aria-label={label}
        onClick={() => onPageChange?.(target)}
        className={baseClass}
      >
        {target}
      </button>
    );
  }

  function arrowControl(direction: "previous" | "next", enabled: boolean) {
    const target = direction === "previous" ? page - 1 : page + 1;
    const label = direction === "previous" ? "Previous page" : "Next page";
    const icon =
      direction === "previous" ? (
        <ChevronLeft size={20} aria-hidden="true" />
      ) : (
        <ChevronRight size={20} aria-hidden="true" />
      );

    if (!enabled) {
      return (
        <button
          type="button"
          aria-label={label}
          disabled
          className={`${baseClass} cursor-not-allowed text-muted`}
        >
          {icon}
        </button>
      );
    }

    return hrefFor ? (
      <Link href={hrefFor(target)} aria-label={label} className={baseClass}>
        {icon}
      </Link>
    ) : (
      <button
        type="button"
        aria-label={label}
        onClick={() => onPageChange(target)}
        className={baseClass}
      >
        {icon}
      </button>
    );
  }

  return (
    <nav aria-label="Pages">
      <ul className="flex flex-wrap items-center gap-2">
        <li>{arrowControl("previous", canPrevious)}</li>
        {Array.from({ length: Math.max(0, pageCount) }, (_, index) => {
          const target = index + 1;
          return (
            <li key={target}>
              {target === page ? (
                <span
                  aria-current="page"
                  className="grid size-11 shrink-0 place-items-center bg-ink text-white"
                >
                  {target}
                </span>
              ) : (
                pageControl(target, `Page ${target}`)
              )}
            </li>
          );
        })}
        <li>{arrowControl("next", canNext)}</li>
      </ul>
    </nav>
  );
}
