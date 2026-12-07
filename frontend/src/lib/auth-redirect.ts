import type { ActiveRole } from "@/types";

export function roleDashboardHref(role: ActiveRole | null | undefined) {
  if (role === "admin") {
    return "/admin/approvals";
  }
  if (role === "employer") {
    return "/employer";
  }
  return "/seeker/dashboard";
}
