"use client";

import { useEffect, useRef, useState } from "react";

type UnsavedChangesGuardOptions = {
  /** Blocks leaving while the form differs from its saved values. */
  isDirty: boolean;
  /** Destination offered when browser Back tries to leave the form. */
  fallbackHref: string;
};

type UnsavedChangesGuard = {
  /** Holds the blocked destination while the leave dialog is open. */
  pendingHref: string | null;
  /** Asks before navigating, returning false when leaving is blocked. */
  requestLeave: (href: string) => boolean;
  /** Confirms leaving and returns the blocked destination. */
  confirmLeave: () => string | null;
  /** Cancels a blocked leave and keeps the form open. */
  cancelLeave: () => void;
  /** Allows the next navigation after a save or a submit. */
  allowLeave: () => void;
};

/** Blocks navigation away from unsaved form changes until confirmed. */
export function useUnsavedChangesGuard(options: UnsavedChangesGuardOptions): UnsavedChangesGuard {
  const { isDirty, fallbackHref } = options;
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const bypassRef = useRef(false);
  const hasGuardEntryRef = useRef(false);

  useEffect(() => {
    if (!isDirty) {
      // A saved form owns no guard entry, so Back should work immediately again.
      if (hasGuardEntryRef.current && !bypassRef.current) {
        hasGuardEntryRef.current = false;
        window.history.back();
      }
      hasGuardEntryRef.current = false;
      return;
    }

    // Push once when the form first becomes dirty so Back can be intercepted.
    if (!hasGuardEntryRef.current) {
      window.history.pushState({ employerJobForm: true }, "");
      hasGuardEntryRef.current = true;
    }

    /** Warns before the tab or window closes with unsaved changes. */
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    /** Holds browser Back on the form until the leave choice is made. */
    function handlePopState() {
      if (bypassRef.current) {
        return;
      }
      window.history.pushState({ employerJobForm: true }, "");
      setPendingHref(fallbackHref);
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [fallbackHref, isDirty]);

  useEffect(() => {
    if (!isDirty) {
      return;
    }

    /** Holds in-page link navigation until the leave choice is made. */
    function handleClick(event: MouseEvent) {
      if (bypassRef.current || event.metaKey || event.ctrlKey || event.shiftKey) {
        return;
      }
      const targetElement = event.target instanceof Element ? event.target : null;
      const anchor = targetElement?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }
      const destination = new URL(anchor.href);
      if (destination.origin !== window.location.origin) {
        return;
      }
      const destinationSuffix = destination.search + destination.hash;
      const destinationPath = destination.pathname + destinationSuffix;
      const currentSuffix = window.location.search + window.location.hash;
      const currentPath = window.location.pathname + currentSuffix;
      if (destinationPath === currentPath) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      setPendingHref(destinationPath);
    }

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, [isDirty]);

  /** Holds a requested navigation or allows it when the form is clean. */
  function requestLeave(href: string) {
    if (!isDirty || bypassRef.current) {
      return true;
    }
    setPendingHref(href);
    return false;
  }

  /** Confirms a held navigation and returns its destination. */
  function confirmLeave() {
    bypassRef.current = true;
    hasGuardEntryRef.current = false;
    const href = pendingHref;
    setPendingHref(null);
    return href;
  }

  /** Cancels a held navigation and returns focus to the form. */
  function cancelLeave() {
    setPendingHref(null);
  }

  /** Allows the next navigation after values were saved. */
  function allowLeave() {
    bypassRef.current = true;
  }

  return { pendingHref, requestLeave, confirmLeave, cancelLeave, allowLeave };
}
