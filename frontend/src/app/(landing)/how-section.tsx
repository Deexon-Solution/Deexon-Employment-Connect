import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { SectionLabel } from "@/components/ui";

import { landingContent } from "./landing-content";
import { landingImages } from "./landing-images";
import { PhotoBlock } from "./photo-block";

/** Renders the numbered steps from profile to first day, like an editorial index. */
function StepList() {
  return (
    <ol className="m-0 flex list-none flex-col p-0">
      {landingContent.steps.map((step, index) => (
        <li
          key={step.title}
          data-reveal=""
          className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-border py-5"
        >
          <span className="font-display text-[28px] leading-tight">{step.title}</span>
          <span className="pt-2 text-xs font-bold text-muted">{`0${index + 1}`}</span>
          <span className="col-span-2 mt-1 text-[15px] leading-relaxed text-secondary">
            {step.description}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Renders the safety promise as a large pull quote. */
function SafetyQuote() {
  return (
    <figure
      data-reveal="right"
      className="m-0 flex h-full flex-col justify-between gap-8 rounded-[28px] bg-surface p-8 sm:p-10"
    >
      <span aria-hidden="true" className="font-display text-[84px] leading-[0.6] text-accent">
        “
      </span>
      <blockquote className="m-0 font-display text-[clamp(28px,3vw,38px)] leading-[1.12]">
        No upfront fees. Ever. {landingContent.safety.split(". ")[0]}.
      </blockquote>
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <span className="label-caps text-muted">— The DX Connect promise</span>
        <Link href="/safety" className="inline-flex min-h-11 items-center gap-1.5 label-caps">
          Safety tips
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </figcaption>
    </figure>
  );
}

/** The "how it works" section: steps, a photo of a room and the safety promise. */
export function HowSection() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-surface-raised">
      <div className="container-page grid gap-6 py-16 lg:grid-cols-3 lg:py-20">
        <div className="flex flex-col gap-6">
          <div data-reveal="">
            <SectionLabel label="How it works" />
          </div>
          <h2 data-reveal="" className="m-0">
            Three steps to a new start.
          </h2>
          <StepList />
        </div>
        <PhotoBlock
          reveal="zoom"
          image={landingImages.offerStep}
          sizes="(max-width: 1023px) 100vw, 33vw"
          className="min-h-[360px]"
        />
        <SafetyQuote />
      </div>
    </section>
  );
}
