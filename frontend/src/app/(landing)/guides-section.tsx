import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { SectionLabel } from "@/components/ui";

import { landingImages, type LandingImage } from "./landing-images";
import { PhotoBlock } from "./photo-block";

/** A short guide on the landing page that links to a full page on the site. */
type Guide = {
  /** Small label above the title. */
  topic: string;
  /** The guide's title. */
  title: string;
  /** Where the guide lives. */
  href: string;
  /** The guide's photo. */
  image: LandingImage;
};

const GUIDES: Guide[] = [
  {
    topic: "Getting started",
    title: "How DX Connect works, from profile to first day",
    href: "/help",
    image: landingImages.profileStep,
  },
  {
    topic: "Safety",
    title: "How to spot a fake job before it costs you",
    href: "/safety",
    image: landingImages.skyline,
  },
  {
    topic: "Moving",
    title: "What every employer must show about the room",
    href: "/employers",
    image: landingImages.moveStep,
  },
];

/** Renders one guide as a photo with its topic and title. */
function GuideCard({ guide }: { guide: Guide }) {
  return (
    <Link href={guide.href} data-reveal="" className="group flex flex-col gap-4">
      <PhotoBlock
        image={guide.image}
        sizes="(max-width: 767px) 100vw, 33vw"
        className="aspect-[4/3]"
        imageClassName="group-hover:scale-[1.05]"
      />
      <span className="label-caps text-muted">{guide.topic}</span>
      <span className="text-[18px] font-bold leading-snug group-hover:underline">
        {guide.title}
      </span>
    </Link>
  );
}

/** Three short guides for people about to move for work. */
export function GuidesSection() {
  return (
    <section>
      <div className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_3fr] lg:py-20">
        <div data-reveal="" className="flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <SectionLabel label="Before you move" />
            <h2 className="m-0">Good to know.</h2>
          </div>
          <Link href="/help" className="inline-flex min-h-11 items-center gap-1.5 label-caps">
            Visit the help centre
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {GUIDES.map((guide) => (
            <GuideCard key={guide.title} guide={guide} />
          ))}
        </div>
      </div>
    </section>
  );
}
