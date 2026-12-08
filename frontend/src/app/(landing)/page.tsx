import type { Metadata } from "next";

import { PublicShell } from "@/components/shells";

import { AboutSection } from "./about-section";
import { CitiesSection } from "./cities-section";
import { CtaSection } from "./cta-section";
import { HeroSection } from "./hero-section";
import { LatestJobsSection } from "./latest-jobs-section";
import { SafetySection } from "./safety-section";

export const metadata: Metadata = {
  title: { absolute: "DX Connect: jobs with a place to stay, across Nigeria" },
  description:
    "Jobs from verified employers across Nigeria, with the room, the cost and the distance shown before you apply.",
};

export default function LandingPage() {
  return (
    <PublicShell>
      <HeroSection />
      <AboutSection />
      <LatestJobsSection />
      <CitiesSection />
      <SafetySection />
      <CtaSection />
    </PublicShell>
  );
}
