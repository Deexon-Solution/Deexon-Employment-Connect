"use client";

import { useId } from "react";

import { ChevronDown } from "lucide-react";

import { Avatar } from "@/components/ui";
import type { User } from "@/types";

import { EmployerAccountLinks } from "./employer-account-links";
import { useEmployerMenu } from "./use-employer-menu";
import { useEmployerProfile } from "./use-employer-profile";

const NAME_WORD_LIMIT = 2;

type EmployerAccountMenuProps = {
  /** Employer account used to find the business name. */
  user: User;
  /** Signals an intentional departure from the employer role. */
  onLeave: () => void;
};

/** Shows the active business on the trigger and puts secondary links inside a keyboard menu. */
export function EmployerAccountMenu({ user, onLeave }: EmployerAccountMenuProps) {
  const menuId = useId();
  const { isOpen, menuRef, handleClose, handleToggle } = useEmployerMenu();
  const { data: profile } = useEmployerProfile(user.id);
  const businessName = profile?.businessName || user.pendingBusinessName || "Employer";
  const nameWords = businessName.trim().split(/\s+/).slice(0, NAME_WORD_LIMIT);
  const initials = nameWords
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        aria-label={`${businessName} account menu`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={handleToggle}
        className="flex min-h-11 w-full items-center gap-2 text-left"
      >
        <span aria-hidden="true">
          <Avatar initials={initials} size={32} />
        </span>
        <span className="truncate text-[13.5px] font-semibold">{nameWords.join(" ")}</span>
        <ChevronDown className="size-3.5 shrink-0" aria-hidden="true" />
      </button>
      {isOpen && (
        <>
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            className="fixed inset-0 z-40 cursor-default"
            onClick={handleClose}
          />
          <div
            id={menuId}
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Employer account menu"
            tabIndex={-1}
            className={
              "menu-in absolute top-full right-0 z-50 mt-2 max-h-[calc(100dvh-76px)] w-[260px] " +
              "overflow-y-auto rounded-[20px] border border-border/70 bg-white shadow-panel"
            }
          >
            <EmployerAccountLinks onNavigate={handleClose} onLeave={onLeave} />
          </div>
        </>
      )}
    </div>
  );
}
