"use client";

import type { ReactNode } from "react";

import { SectionLabel } from "./section-label";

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
    <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <SectionLabel label={eyebrow} />
        <h1 className="mt-4 text-[56px] leading-[0.9] sm:text-[72px]">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap gap-3 sm:justify-end">{actions}</div>}
    </header>
  );
}
