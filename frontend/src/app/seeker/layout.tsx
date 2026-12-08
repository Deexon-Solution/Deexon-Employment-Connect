"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SeekerShell } from "./SeekerShell";
import { useAuth } from "@/services/auth";
import { Skeleton } from "@/components/ui";
export default function SeekerLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || !user.roles.includes("seeker"))) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      router.replace(`/sign-in?next=${next}`);
    }
  }, [isLoading, router, user]);

  const loading = isLoading || !user || !user.roles.includes("seeker");

  return (
    <SeekerShell loading={loading}>
      {loading ? (
        <>
          <div hidden aria-hidden="true">
            {children}
          </div>
          <div role="status" className="flex flex-col gap-6">
            <span className="sr-only">Loading your account</span>
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </>
      ) : (
        children
      )}
    </SeekerShell>
  );
}
