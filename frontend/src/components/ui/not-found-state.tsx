import { ButtonLink } from "./button";
import { cn } from "./cn";
import type { ReactNode } from "react";

/** Use when a requested resource is missing and a clear route back is available. */
export function NotFoundState({
  title,
  message,
  href = "/",
  actionLabel,
  code = "404",
  actions,
}: {
  title: string;
  message: string;
  href?: string;
  actionLabel?: string;
  code?: string;
  actions?: ReactNode;
}) {
  return (
    <div className={cn("grid justify-items-start gap-4 bg-card p-8 text-left on-dark")}>
      <p className="font-display text-[96px] leading-none text-accent">{code}</p>
      <p className="font-display text-[32px] uppercase leading-none">{title}</p>
      <p className="text-on-dark-muted">{message}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {actions ?? (
          <ButtonLink href={href} variant="gold">
            {actionLabel}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
