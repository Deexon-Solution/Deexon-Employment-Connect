"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { AdminShell } from "@/components/admin/admin-shell";
import { ButtonLink, Skeleton } from "@/components/ui";
import { useAuth } from "@/services/auth";

/** Guards every admin screen, redirecting signed-out visitors and showing staff-only copy otherwise. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const isAdmin = Boolean(user?.roles.includes("admin") || user?.activeRole === "admin");
  const isBlocked = !isLoading && Boolean(user) && !isAdmin;

  useEffect(() => {
    if (!isLoading && !user) {
      const nextPath = encodeURIComponent(window.location.pathname + window.location.search);
      router.replace(`/sign-in?next=${nextPath}`);
    }
  }, [isLoading, router, user]);

  if (isBlocked) {
    return (
      <AdminShell>
        <div className="grid gap-6">
          <h1 className="font-display text-[40px] uppercase leading-none max-sm:text-[32px]">
            This area is for DX Connect staff
          </h1>
          <p className="max-w-prose text-sm text-secondary">
            You are signed in, but this account does not have the admin role. Your account has not
            been signed out.
          </p>
          <ButtonLink href="/" className="w-fit">
            GO HOME
          </ButtonLink>
        </div>
      </AdminShell>
    );
  }

  const isWaiting = isLoading || !user || !isAdmin;
  return (
    <AdminShell>
      {isWaiting ? (
        <div role="status" className="flex flex-col gap-6">
          <span className="sr-only">Loading your account</span>
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        children
      )}
    </AdminShell>
  );
}
