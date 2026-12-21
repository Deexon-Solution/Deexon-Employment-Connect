/** Names the admin destinations shown in the top bar and mobile menu. */
export const ADMIN_LINKS = [
  { label: "DASHBOARD", href: "/admin" },
  { label: "EMPLOYERS", href: "/admin/employers" },
  { label: "JOBS", href: "/admin/jobs" },
  { label: "REPORTS", href: "/admin/reports" },
  { label: "USERS", href: "/admin/users" },
  { label: "EXPORTS", href: "/admin/exports" },
] as const;

/** Returns true when a link is the current admin page, treating Dashboard as exact. */
export function isCurrentAdminLink(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
