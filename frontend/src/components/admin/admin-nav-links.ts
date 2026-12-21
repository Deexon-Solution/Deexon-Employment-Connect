/** Names the admin destinations shown in the top bar and mobile menu. */
export const ADMIN_LINKS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Employers", href: "/admin/employers" },
  { label: "Jobs", href: "/admin/jobs" },
  { label: "Reports", href: "/admin/reports" },
  { label: "Users", href: "/admin/users" },
  { label: "Exports", href: "/admin/exports" },
] as const;

/** Returns true when a link is the current admin page, treating Dashboard as exact. */
export function isCurrentAdminLink(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
