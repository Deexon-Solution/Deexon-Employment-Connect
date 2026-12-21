import { ArrowRight } from "lucide-react";

import { ButtonLink } from "@/components/ui";
import type { EmployerDashboard } from "@/types";

type DashboardAttentionProps = {
  /** Supplies the employer service's tasks and their matching routes. */
  attention: EmployerDashboard["attention"];
};

/** Keeps the tasks that need a decision at the top of the dashboard. */
export function DashboardAttention({ attention }: DashboardAttentionProps) {
  return (
    <section aria-labelledby="dashboard-attention">
      <h2
        id="dashboard-attention"
        className="label-caps border-b-2 border-border pb-2.5 text-[11px]"
      >
        Needs your attention
      </h2>
      {attention.length === 0 ? (
        <p className="border-b border-border py-5 text-[15px] text-secondary">
          Nothing needs you right now.
        </p>
      ) : (
        <ul data-reveal-children="">
          {attention.map(({ kind, label, href }) => (
            <li
              key={`${kind}:${href}`}
              className={
                "flex min-h-[77px] items-center justify-between gap-4 " +
                "border-b border-border py-3"
              }
            >
              <span className="min-w-0 text-[15px] leading-snug wrap-anywhere">{label}</span>
              <ButtonLink
                href={href}
                prefetch={false}
                variant="ghost"
                aria-label={`Open: ${label}`}
                className="shrink-0 text-[11px]"
              >
                Open <ArrowRight className="size-3" aria-hidden="true" />
              </ButtonLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
