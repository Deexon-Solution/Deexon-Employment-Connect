"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/services/auth";

/** Waits for auth restoration before opening the workspace or asking the user to sign in. */
export function useEmployerAccess() {
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();
  const hasLeft = useRef(false);
  const canOpen = user?.activeRole === "employer" && user.roles.includes("employer");

  useLayoutEffect(() => {
    return () => {
      // An intentional exit only bypasses the redirect until the workspace is hidden.
      hasLeft.current = false;
    };
  }, []);

  useEffect(() => {
    if (isLoading || canOpen || hasLeft.current) {
      return;
    }

    hasLeft.current = true;
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    if (user) {
      // Sign-in otherwise resumes the wrong role and sends it straight back to this guard.
      signOut();
    }
    router.replace(`/sign-in?next=${next}`);
  }, [canOpen, isLoading, router, signOut, user]);

  /** Lets the chosen role switch or sign-out navigation finish without a competing redirect. */
  function handleLeave() {
    hasLeft.current = true;
  }

  return { employerUser: canOpen ? user : null, onLeave: handleLeave };
}
