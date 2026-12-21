"use client";

import { Suspense, useId } from "react";

import { Menu, X } from "lucide-react";

import { MENU_BUTTON } from "@/components/layout/nav-styles";
import { ButtonLink } from "@/components/ui";

import { EmployerAccountLinks } from "./employer-account-links";
import { EmployerNavLinks } from "./employer-nav-links";
import { EMPLOYER_ROUTES } from "./employer-routes";
import { useEmployerMenu } from "./use-employer-menu";

type EmployerMobileMenuProps = {
  /** Signals an intentional departure from the employer workspace. */
  onLeave: () => void;
};

/** Exposes the whole employer workspace in one scrollable phone menu. */
export function EmployerMobileMenu({ onLeave }: EmployerMobileMenuProps) {
  const menuId = useId();
  const { isOpen, menuRef, handleClose, handleToggle } = useEmployerMenu();

  return (
    <div className="ml-auto min-[960px]:hidden">
      <button
        type="button"
        className={MENU_BUTTON}
        aria-label={isOpen ? "Close employer menu" : "Open employer menu"}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={handleToggle}
      >
        {isOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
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
            aria-label="Employer menu"
            tabIndex={-1}
            className={
              "menu-in absolute inset-x-0 top-full z-50 mt-2 max-h-[calc(100dvh-110px)] " +
              "overflow-y-auto rounded-[24px] border border-border/70 bg-surface-raised p-2 shadow-panel"
            }
          >
            <nav aria-label="Employer" className="grid gap-1">
              <Suspense>
                <EmployerNavLinks isMobile onNavigate={handleClose} />
              </Suspense>
            </nav>
            <div className="my-2 border-y border-border/60 px-2 py-3">
              <ButtonLink
                href={EMPLOYER_ROUTES.newJob}
                prefetch={false}
                onClick={handleClose}
                className="w-full"
              >
                Post a job
              </ButtonLink>
            </div>
            <EmployerAccountLinks isMobile onNavigate={handleClose} onLeave={onLeave} />
          </div>
        </>
      )}
    </div>
  );
}
