"use client";

import { ButtonLink } from "@/components/ui";
import { useAuth } from "@/services/auth";

import { landingContent } from "./landing-content";
import { landingImages } from "./landing-images";
import { PhotoBlock } from "./photo-block";

/** The closing call to action: sign up as a job seeker, or start hiring. */
export function CtaSection() {
  const { user } = useAuth();
  const employerHref = user?.roles.includes("employer") ? "/employer" : "/sign-up?role=employer";

  return (
    <section className="pb-16 lg:pb-20">
      <div className="container-page">
        <div
          data-reveal="zoom"
          className="on-dark grid overflow-hidden rounded-[36px] bg-ink text-on-dark lg:grid-cols-[1.2fr_1fr]"
        >
          <div className="flex flex-col gap-7 p-8 sm:p-12 lg:p-16">
            <p className="m-0 label-caps text-on-dark-muted">Start today</p>
            <h2 className="m-0 text-[clamp(40px,5vw,68px)] leading-[1]">
              Let&apos;s get you hired, <em className="text-[#d9c3a0]">and settled.</em>
            </h2>
            <p className="m-0 max-w-[420px] text-[15px] leading-relaxed text-on-dark-muted">
              {landingContent.callToAction[0]} {landingContent.callToAction[1]}
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/sign-up" variant="outline">
                Create a free account
              </ButtonLink>
              <ButtonLink href={employerHref} className="border border-line-dark">
                I am hiring
              </ButtonLink>
            </div>
          </div>
          <PhotoBlock
            image={landingImages.story}
            sizes="(max-width: 1023px) 100vw, 45vw"
            className="m-3 min-h-[300px] rounded-[28px]"
            imageClassName="photo-settle"
          />
        </div>
      </div>
    </section>
  );
}
