"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { SeekerShell } from "./SeekerShell";
import { useAuth } from "@/services/auth";
import { Skeleton } from "@/components/ui";
export default function SeekerLayout({ children }: { children: React.ReactNode }) { const { user, isLoading } = useAuth(); const router = useRouter(); useEffect(() => { if (!isLoading && (!user || !user.roles.includes("seeker"))) router.replace(`/sign-in?next=${encodeURIComponent("/seeker/dashboard")}`); }, [isLoading, router, user]); if (isLoading || !user) return <div className="p-6"><Skeleton className="h-screen" /></div>; return <SeekerShell>{children}</SeekerShell>; }
