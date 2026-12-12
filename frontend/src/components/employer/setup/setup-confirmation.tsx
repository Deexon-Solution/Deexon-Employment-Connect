"use client";

import { useEffect, useRef } from "react";

import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import { ButtonLink } from "@/components/ui";

/** Explains the review process and moves focus out of the completed setup form. */
export function SetupConfirmation() {
  const confirmationRef = useRef<HTMLElement>(null);

  useEffect(() => {
    confirmationRef.current?.focus();
  }, []);

  return (
    <section
      ref={confirmationRef}
      tabIndex={-1}
      aria-label="Verification submitted"
      className="grid max-w-[760px] gap-7"
    >
      <EmployerPageHeader eyebrow="Verification submitted" title="We're checking your business" />
      <ul className="grid gap-2 text-secondary">
        <li>We’ll review your business details and documents.</li>
        <li>You can prepare job drafts while you wait.</li>
        <li>Jobs can go live after both the business and the job are approved.</li>
      </ul>
      <div className="grid gap-3 sm:flex sm:flex-wrap">
        <ButtonLink href={EMPLOYER_ROUTES.dashboard}>Go to dashboard</ButtonLink>
        <ButtonLink href={EMPLOYER_ROUTES.newJob} variant="outline" prefetch={false}>
          Start a job draft
        </ButtonLink>
      </div>
    </section>
  );
}
