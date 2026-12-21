"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { MoreHorizontal } from "lucide-react";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import type { EmployerVacancy } from "@/types";

import { canEditVacancy, getVacancyTitle } from "./job-tabs";

const ITEM_CLASS_NAME =
  "flex min-h-11 w-full items-center px-4 text-left text-sm text-ink hover:bg-surface-sunken";

const MENU_BUTTON_CLASS_NAME =
  "grid size-11 place-items-center rounded-full border border-border bg-white " +
  "hover:bg-surface-sunken";

const MENU_PANEL_CLASS_NAME =
  "absolute right-0 top-full z-30 mt-1 min-w-48 border border-border " +
  "bg-white py-1 shadow-panel";

type JobActionsMenuProps = {
  /** Supplies the job title and the actions allowed for its status. */
  vacancy: EmployerVacancy;
  /** Copies the job into a new draft through the parent mutation. */
  onDuplicate: (vacancy: EmployerVacancy) => void;
  /** Opens the close confirmation for a live job. */
  onCloseRequest: (vacancy: EmployerVacancy) => void;
};

/** Opens row actions for one job without leaving the jobs list. */
export function JobActionsMenu({ vacancy, onDuplicate, onCloseRequest }: JobActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const title = getVacancyTitle(vacancy);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current?.contains(event.target as Node)) {
        return;
      }
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isOpen]);

  /** Closes the menu with Escape and returns focus to its button. */
  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") {
      return;
    }
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  /** Closes the menu when focus moves outside the actions. */
  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (containerRef.current?.contains(event.relatedTarget as Node)) {
      return;
    }
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Actions for ${title}`}
        onClick={() => setIsOpen(!isOpen)}
        className={MENU_BUTTON_CLASS_NAME}
      >
        <MoreHorizontal className="size-5" aria-hidden="true" />
      </button>
      {isOpen && (
        <div role="menu" aria-label={`Actions for ${title}`} className={MENU_PANEL_CLASS_NAME}>
          <Link
            role="menuitem"
            href={`${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`}
            prefetch={false}
            className={ITEM_CLASS_NAME}
            onClick={() => setIsOpen(false)}
          >
            View
          </Link>
          {canEditVacancy(vacancy) && (
            <Link
              role="menuitem"
              href={`${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}/edit`}
              prefetch={false}
              className={ITEM_CLASS_NAME}
              onClick={() => setIsOpen(false)}
            >
              Edit
            </Link>
          )}
          <button
            role="menuitem"
            type="button"
            className={ITEM_CLASS_NAME}
            onClick={() => {
              setIsOpen(false);
              onDuplicate(vacancy);
            }}
          >
            Duplicate
          </button>
          {vacancy.moderationStatus === "LIVE" && (
            <button
              role="menuitem"
              type="button"
              className={`${ITEM_CLASS_NAME} text-danger`}
              onClick={() => {
                setIsOpen(false);
                onCloseRequest(vacancy);
              }}
            >
              Close
            </button>
          )}
        </div>
      )}
    </div>
  );
}
