"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/components/ui/cn";

import { EMPLOYER_ROUTES } from "./employer-routes";

const NAV_LINKS = [
  { label: "Dashboard", href: EMPLOYER_ROUTES.dashboard },
  { label: "Jobs", href: EMPLOYER_ROUTES.jobs },
  { label: "Applicants", href: EMPLOYER_ROUTES.applicants },
  { label: "Company", href: EMPLOYER_ROUTES.company },
];

type EmployerNavLinksProps = {
  /** Displays full-width rows in the phone menu. */
  isMobile?: boolean;
  /** Closes the menu when navigating from it. */
  onNavigate?: () => void;
};

/** Highlights the active area on the main link and its nested routes. */
export function EmployerNavLinks({ isMobile = false, onNavigate }: EmployerNavLinksProps) {
  const pathname = usePathname();

  return NAV_LINKS.map(({ label, href }) => {
    const isCurrent = pathname === href || pathname.startsWith(`${href}/`);

    return (
      <Link
        key={href}
        href={href}
        prefetch={href === EMPLOYER_ROUTES.dashboard ? undefined : false}
        aria-current={isCurrent ? "page" : undefined}
        onClick={onNavigate}
        className={cn(
          "label-caps flex min-h-11 items-center hover:underline hover:underline-offset-[6px]",
          isMobile
            ? "border-b border-border px-5 py-4 text-[13px] tracking-[.12em]"
            : "border-l border-border px-2.5 min-[1140px]:px-4",
          isCurrent && "underline underline-offset-[6px]",
        )}
      >
        {label}
      </Link>
    );
  });
}
