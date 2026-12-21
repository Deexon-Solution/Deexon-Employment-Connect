"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { ChevronDown } from "lucide-react";

import { useAuth } from "@/services/auth";

/** Renders the signed-in admin's account menu with a sign-out action. */
export function AdminAccountMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  /** Signs the admin out and returns to the public home page. */
  function handleSignOut() {
    signOut();
    setIsOpen(false);
    onNavigate?.();
    router.push("/");
  }

  if (!user) {
    return null;
  }
  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setIsOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 text-left"
      >
        <span className="max-w-40 truncate text-sm font-semibold">{user.email}</span>
        <ChevronDown className="size-4" aria-hidden="true" />
      </button>
      {isOpen && (
        <div
          role="menu"
          aria-label="Account menu"
          className={
            "absolute right-0 top-full z-50 w-[240px] border border-border bg-white " +
            "shadow-panel"
          }
        >
          <p className="break-all border-b border-border p-4 text-sm text-secondary">
            {user.email}
          </p>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className={
              "flex h-12 w-full items-center px-4 text-left text-sm font-semibold " +
              "text-danger hover:bg-surface"
            }
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
