"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { roleDashboardHref } from "@/lib/auth-redirect";
import { useAuth } from "@/services/auth";

type SignedInRedirectProps = {
  /**
   * "dashboard": every signed-in person goes to their own dashboard (the home page).
   * "seeker-jobs": signed-in job seekers go to the same page inside their own job pages.
   */
  mode: "dashboard" | "seeker-jobs";
};

/** Sends signed-in people from a public page to their own version of it. */
export function SignedInRedirect({ mode }: SignedInRedirectProps) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading || !user) {
      return;
    }
    if (mode === "dashboard") {
      router.replace(roleDashboardHref(user.activeRole));
      return;
    }
    if (user.activeRole !== "seeker" || !user.roles.includes("seeker")) {
      return;
    }
    const { pathname, search } = window.location;
    const slug = pathname.replace(/^\/vacancies\/?/, "");
    if (slug) {
      router.replace(`/seeker/jobs/${slug}`);
      return;
    }
    // The public list shows every job, which is the "all" tab for a job seeker.
    const params = new URLSearchParams(search);
    params.set("tab", "all");
    router.replace(`/seeker/jobs?${params.toString()}`);
  }, [isLoading, mode, router, user]);

  return null;
}
