import Link from "next/link";

import { SectionNumber } from "./section-number";
import { landingContent } from "./landing-content";

export function AboutIntroPanel({ showStory }: { showStory: boolean }) {
  return (
    <article className="relative z-[1] flex w-[86%] flex-wrap bg-card shadow-stack max-[959px]:w-full max-[639px]:w-[calc(100%-12px)]">
      <nav
        aria-label="About sections"
        className="flex flex-[0_0_170px] flex-col gap-5 py-14 pl-10 text-[11px] font-semibold tracking-[.16em] max-[959px]:flex-[1_1_100%] max-[959px]:flex-row max-[959px]:overflow-x-auto max-[959px]:px-7 max-[959px]:pt-7 max-[959px]:pb-0 max-[959px]:whitespace-nowrap max-[959px]:gap-6"
      >
        <Link href="#about" aria-current="location" className="text-accent">
          OUR STORY
        </Link>
        <Link href="#how">HOW IT WORKS</Link>
        {showStory && <Link href="#voices">IN THEIR WORDS</Link>}
        <Link href="#safety">SAFETY</Link>
        <Link href="/employer">EMPLOYERS</Link>
      </nav>
      <div className="flex flex-[1_1_280px] items-center justify-center p-4">
        <SectionNumber value="01" className="text-[300px] max-[639px]:text-[150px]" />
      </div>
      <div className="flex flex-[1_1_340px] flex-col gap-[18px] py-16 pr-14 pl-2 max-[639px]:px-6 max-[639px]:pt-2 max-[639px]:pb-10">
        <p className="m-0 text-[11px] font-bold tracking-[.18em] text-accent">ABOUT US</p>
        <h2 className="m-0 font-body text-[20px] leading-[1.5] font-semibold tracking-[.14em]">
          WE CONNECT WORK
          <br />
          WITH A PLACE TO LIVE
        </h2>
        <span aria-hidden="true" className="h-0.5 w-12 bg-accent" />
        {landingContent.about.map((paragraph) => (
          <p key={paragraph} className="m-0 text-[14px] leading-[1.8] text-on-dark-muted">
            {paragraph}
          </p>
        ))}
        <Link href="#how" className="mt-1.5 text-[12px] font-semibold tracking-[.14em]">
          SEE HOW IT WORKS →
        </Link>
      </div>
    </article>
  );
}
