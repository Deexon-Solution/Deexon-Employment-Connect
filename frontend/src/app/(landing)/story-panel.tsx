import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui";

import { landingContent } from "./landing-content";
import { landingImages } from "./landing-images";
import { PhotoBlock } from "./photo-block";
import { SectionNumber } from "./section-number";

const placeholderStory =
  "“[A worker’s story about finding a job and a room through DX Connect, in their own words, shared with consent.]”";

export function StoryPanel() {
  const story = landingContent.story;

  return (
    <article
      id="voices"
      className="relative z-[3] mt-[-56px] ml-[5%] flex w-[74%] flex-wrap items-center bg-card shadow-stack scroll-mt-6 max-[639px]:mt-[-20px] max-[639px]:ml-0 max-[639px]:w-full"
    >
      <div className="flex flex-[1_1_220px] items-center justify-center px-4 pt-8">
        <SectionNumber value="03" className="text-[240px] max-[639px]:text-[150px]" />
      </div>
      <div className="flex min-w-0 flex-[2_1_400px] flex-col gap-[22px] p-14 max-[639px]:p-10 max-[639px]:px-6">
        <p className="m-0 text-[11px] font-bold tracking-[.18em] text-accent">IN THEIR WORDS</p>
        <blockquote className="m-0 text-[22px] leading-[1.5] text-on-dark">
          {story?.quote ?? placeholderStory}
        </blockquote>
        <div className="flex flex-wrap items-center gap-[14px]">
          <PhotoBlock
            image={landingImages.storyPortrait}
            tone="bg-[#2A2A2D]"
            className="size-[52px] rounded-full"
          />
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-bold tracking-[.16em]">
              {story?.name ?? "[NAME]"}
            </span>
            <span className="block text-[13px] text-on-dark-muted">
              {story?.role ?? "[Job title], [City]"}
            </span>
          </span>
          <span className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Previous story"
              disabled
              className="!border-line-dark !bg-transparent !text-on-dark"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="gold" size="icon" aria-label="Next story" disabled>
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </span>
        </div>
      </div>
    </article>
  );
}
