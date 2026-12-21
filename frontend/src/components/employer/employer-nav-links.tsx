"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  MOBILE_LINK,
  MOBILE_LINK_ACTIVE,
  NAV_PILL,
  NAV_PILL_ACTIVE,
} from "@/components/layout/nav-styles";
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
        className={
          isMobile
            ? cn(MOBILE_LINK, isCurrent && MOBILE_LINK_ACTIVE)
            : cn(NAV_PILL, isCurrent && NAV_PILL_ACTIVE)
        }
      >
        {label}
      </Link>
    );
  });
}
