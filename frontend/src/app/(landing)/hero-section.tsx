"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

import { enterStep } from "@/components/motion";
import { ButtonLink, SectionLabel } from "@/components/ui";

import { HeroSearch } from "./hero-search";
import { landingContent } from "./landing-content";
import { landingImages } from "./landing-images";
import { PhotoBlock } from "./photo-block";

/** The three promises shown under the hero search. */
const PROMISES = ["Every employer checked", "Room shown before you apply", "Never pay to apply"];

/** Renders the circular "verified employers" seal that sits on the hero photo. */
function HeroSeal() {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className="spin-slow size-[112px] rounded-full bg-surface/95 p-1 text-ink shadow-card"
    >
      <defs>
        <path id="hero-seal-ring" d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
      </defs>
      <text className="fill-current text-[10.5px] font-semibold uppercase tracking-[0.2em]">
        <textPath href="#hero-seal-ring">Verified employers · Rooms shown ·</textPath>
      </text>
      <text x="60" y="68" textAnchor="middle" className="fill-current font-display text-[26px]">
        DX
      </text>
    </svg>
  );
}

/** Renders the small floating card that shows a room comes with the job. */
function RoomCard() {
  return (
    <div className="float-soft flex max-w-[280px] items-center gap-3 rounded-[22px] bg-surface-raised p-2.5 pr-4 shadow-panel">
      <span className="relative size-16 shrink-0 overflow-hidden rounded-[16px]">
        <Image src={landingImages.heroRoom.src} alt="" fill sizes="64px" className="object-cover" />
      </span>
      <span className="grid gap-0.5">
        <span className="text-[13px] font-bold text-ink">Private room included</span>
        <span className="text-xs text-muted">Cost, sharing and distance on every job</span>
      </span>
    </div>
  );
}

/** The landing hero: headline, job search, promises and photo. */
export function HeroSection() {
  return (
    <section className="overflow-hidden">
      <div className="container-page grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-16">
        <div className="flex min-w-0 flex-col gap-7">
          <div className="enter-rise" style={enterStep(0)}>
            <SectionLabel label="Jobs across Nigeria" />
          </div>
          <h1 className="m-0 text-[clamp(46px,6.4vw,92px)] leading-[0.98]">
            <span className="enter-rise block" style={enterStep(1)}>
              Find work.
            </span>
            <span className="enter-rise block" style={enterStep(2)}>
              Settle in,
            </span>
            <em className="enter-rise block text-accent" style={enterStep(3)}>
              with a place to stay.
            </em>
          </h1>
          <p
            className="enter-rise m-0 max-w-[460px] text-[17px] leading-relaxed text-secondary"
            style={enterStep(4)}
          >
            {landingContent.hero}
          </p>
          <div className="enter-rise" style={enterStep(5)}>
            <HeroSearch />
          </div>
          <div className="enter-rise flex flex-wrap items-center gap-5" style={enterStep(6)}>
            <ButtonLink href="/vacancies">
              Browse all jobs
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </ButtonLink>
            <Link
              href="/employers"
              className="group inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-ink"
            >
              I am hiring
              <span className="grid size-9 place-items-center rounded-full border border-border bg-surface-raised transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
          <ul
            className="enter-rise m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0"
            style={enterStep(7)}
          >
            {PROMISES.map((promise) => (
              <li
                key={promise}
                className="flex items-center gap-2 text-[13px] font-semibold text-secondary"
              >
                <Check className="size-4 text-accent" aria-hidden="true" />
                {promise}
              </li>
            ))}
          </ul>
        </div>
        <div className="enter-fade relative h-[440px] sm:h-[600px]" style={enterStep(1)}>
          <PhotoBlock
            image={landingImages.heroMain}
            isPriority
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="h-full rounded-[36px]"
            imageClassName="photo-settle"
          />
          <div className="enter-pop absolute -left-2 top-8 sm:-left-8" style={enterStep(5)}>
            <HeroSeal />
          </div>
          <div
            className="enter-pop absolute bottom-5 left-5 right-5 sm:bottom-8 sm:left-auto sm:right-8"
            style={enterStep(7)}
          >
            <RoomCard />
          </div>
        </div>
      </div>
    </section>
  );
}
