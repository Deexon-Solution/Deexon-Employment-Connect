"use client";

import { ButtonLink } from "@/components/ui";
import { useAuth } from "@/services/auth";

import { landingContent } from "./landing-content";

export function CtaSection() {
  const { user } = useAuth();
  const employerHref = user?.roles.includes("employer") ? "/employer" : "/sign-up?role=employer";

  return (
    <section>
      <div className="container-page flex flex-wrap items-end gap-x-10 gap-y-12 pt-[88px] pb-24">
        <div className="relative min-w-0 flex-[1_1_520px]">
          <h2 className="m-0 font-display text-[clamp(56px,8vw,112px)] leading-[.9]">
            LET&apos;S GET
            <br />
            YOU HIRED
          </h2>
          <p
            aria-hidden="true"
            className="script-accent absolute top-full left-[54%] m-0 mt-6 rotate-[-8deg] text-[72px] max-[639px]:static max-[639px]:mt-[32px] max-[639px]:text-right max-[639px]:text-[52px]"
          >
            and settled
          </p>
        </div>
        <div className="flex flex-[1_1_320px] flex-col gap-[18px]">
          <p className="m-0 text-[13px] leading-[1.7] tracking-[.12em]">
            {landingContent.callToAction[0]}
            <br />
            {landingContent.callToAction[1]}
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/sign-up" variant="primary" className="px-[22px] py-4">
              CREATE AN ACCOUNT →
            </ButtonLink>
            <ButtonLink href={employerHref} variant="outline" className="px-[22px] py-4">
              I AM HIRING
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
