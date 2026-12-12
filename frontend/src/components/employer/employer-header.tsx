import { Suspense } from "react";

import { BrandLogo } from "@/components/layout/brand-logo";
import { ButtonLink, Skeleton } from "@/components/ui";
import type { User } from "@/types";

import { EmployerAccountMenu } from "./employer-account-menu";
import { EmployerMobileMenu } from "./employer-mobile-menu";
import { EmployerNavLinks } from "./employer-nav-links";
import { EMPLOYER_ROUTES } from "./employer-routes";

type EmployerHeaderProps = {
  /** Account authorized to use the actions in the employer bar, if any. */
  user: User | null;
  /** Lets the route guard distinguish a chosen role change or sign-out. */
  onLeave: () => void;
};

/** Adapts the seeker-style top bar to employer navigation and phone widths. */
export function EmployerHeader({ user, onLeave }: EmployerHeaderProps) {
  return (
    <header className="relative border-b border-border bg-background">
      <div className="container-page flex max-w-[1344px] items-center justify-between gap-4 py-4">
        <div className="flex shrink-0 items-center gap-4">
          <div className="[&_a]:gap-2 [&_a>span]:text-xl">
            <BrandLogo href={EMPLOYER_ROUTES.dashboard} />
          </div>
          <span
            className={
              "hidden border-l border-border pl-3 text-[10px] tracking-[.16em] " +
              "text-secondary min-[960px]:block"
            }
          >
            EMPLOYER
          </span>
        </div>
        <div className="hidden min-w-0 items-center gap-3 min-[960px]:flex min-[1140px]:gap-4">
          <nav aria-label="Employer" className="flex items-center">
            <Suspense>
              <EmployerNavLinks />
            </Suspense>
          </nav>
          <ButtonLink
            href={EMPLOYER_ROUTES.newJob}
            prefetch={false}
            className="shrink-0 whitespace-nowrap !min-h-11 px-3 min-[1140px]:px-[18px]"
          >
            Post a job
          </ButtonLink>
          <div className="min-w-0 border-l border-border pl-3 min-[1140px]:pl-4">
            {user ? (
              <EmployerAccountMenu user={user} onLeave={onLeave} />
            ) : (
              <Skeleton className="h-9 w-24" />
            )}
          </div>
        </div>
        {user ? <EmployerMobileMenu onLeave={onLeave} /> : null}
      </div>
    </header>
  );
}
