import { SectionLabel } from "@/components/ui";

import { AboutIntroPanel } from "./about-intro-panel";
import { HowPanel } from "./how-panel";
import { StoryPanel } from "./story-panel";
import { landingContent } from "./landing-content";

export function AboutSection() {
  const showStory = landingContent.story !== null || process.env.NODE_ENV !== "production";

  return (
    <section
      id="about"
      className="scroll-mt-6 overflow-hidden bg-ink pt-[104px] pb-[128px] text-on-dark on-dark max-[639px]:pt-16 max-[639px]:pb-[72px]"
    >
      <div className="container-page flex flex-col">
        <div className="mb-10">
          <SectionLabel index="WHO WE ARE" label="DX CONNECT" tone="dark" />
        </div>
        <AboutIntroPanel showStory={showStory} />
        <HowPanel />
        {showStory ? <StoryPanel /> : <span id="voices" className="scroll-mt-6" />}
      </div>
    </section>
  );
}
