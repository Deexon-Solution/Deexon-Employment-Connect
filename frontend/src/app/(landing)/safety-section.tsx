import Link from "next/link";

import { landingContent } from "./landing-content";

export function SafetySection() {
  return (
    <section id="safety" className="scroll-mt-6 bg-card text-on-dark on-dark">
      <div className="container-page flex flex-wrap items-center gap-x-10 gap-y-8 py-[72px]">
        <div className="min-w-0 flex-[1_1_480px]">
          <p className="mt-0 mb-[18px] text-[12px] tracking-[.14em] text-on-dark-muted">SAFETY</p>
          <h2 className="m-0 font-display text-[clamp(52px,7vw,104px)] leading-[.92]">
            NO UPFRONT
            <br />
            FEES. EVER.
          </h2>
        </div>
        <div className="flex flex-[1_1_340px] flex-col gap-4 border-l border-line-dark pl-8 max-[639px]:border-l-0 max-[639px]:border-t max-[639px]:pt-6 max-[639px]:pl-0">
          <p className="m-0 text-[15px] leading-[1.7] text-border">{landingContent.safety}</p>
          <Link href="/safety" className="text-[12px] font-semibold tracking-[.12em] text-accent">
            READ SAFETY TIPS →
          </Link>
        </div>
      </div>
    </section>
  );
}
