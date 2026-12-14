"use client";

import { useEffect, useRef, useState } from "react";

/** Shows the submitted toast once and removes the query flag from the URL. */
export function useSubmittedToast() {
  const [message, setMessage] = useState<string | null>(null);
  const didReadSubmittedRef = useRef(false);

  useEffect(() => {
    const parameters = new URLSearchParams(window.location.search);
    if (parameters.get("submitted") !== "1") {
      return;
    }
    const frame = window.requestAnimationFrame(() => {
      if (didReadSubmittedRef.current) {
        return;
      }
      didReadSubmittedRef.current = true;
      setMessage("Submitted for review. We'll tell you when it's live.");
      window.history.replaceState({}, "", window.location.pathname);
    });
    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return {
    submittedMessage: message,
    dismissSubmittedMessage: () => setMessage(null),
  };
}
