import type { ActiveRole } from "@/types";

export function safeNextPath(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

export function roleDashboardHref(role: ActiveRole | null | undefined) {
  if (role === "admin") {
    return "/admin/approvals";
  }
  if (role === "employer") {
    return "/employer";
  }
  return "/seeker/dashboard";
}
