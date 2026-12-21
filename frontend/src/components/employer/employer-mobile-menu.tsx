"use client";

import { Suspense, useId } from "react";

import { Menu } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui";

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
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Open employer menu"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={handleToggle}
      >
        <Menu className="size-[18px]" aria-hidden="true" />
      </Button>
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
              "menu-in absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-76px)] " +
              "overflow-y-auto border-y border-border bg-surface"
            }
          >
            <nav aria-label="Employer">
              <Suspense>
                <EmployerNavLinks isMobile onNavigate={handleClose} />
              </Suspense>
            </nav>
            <div className="border-b border-border px-5 py-3">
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
