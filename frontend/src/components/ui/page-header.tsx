"use client";

import type { ReactNode } from "react";

import { SectionLabel } from "./section-label";
import { toTitleCase } from "./title-case";

/** Use to establish a page title and its primary actions at the top of a view. */
export function PageHeader({
  eyebrow,
  title,
  actions,
}: {
  eyebrow: string;
  title: string;
  actions?: ReactNode;
}) {
  return (
    <header
      data-reveal=""
      className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <SectionLabel label={eyebrow} />
        <h1 className="mt-4 text-[44px] leading-[1.02] sm:text-[60px]">{toTitleCase(title)}</h1>
      </div>
      {actions && <div className="flex flex-wrap gap-3 sm:justify-end">{actions}</div>}
    </header>
  );
}
