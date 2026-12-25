import type { Metadata } from "next";

import { SignedInRedirect } from "@/components/layout/signed-in-redirect";
import { PublicShell } from "@/components/shells";

import { CitiesSection } from "./cities-section";
import { CtaSection } from "./cta-section";
import { GuidesSection } from "./guides-section";
import { HeroSection } from "./hero-section";
import { HowSection } from "./how-section";
import { LatestJobsSection } from "./latest-jobs-section";
import { LiveBand } from "./live-band";

export const metadata: Metadata = {
  title: { absolute: "DX Connect: jobs with a place to stay, across Nigeria" },
  description:
    "Jobs from verified employers across Nigeria, with the room, the cost and the distance shown before you apply.",
};

export default function LandingPage() {
  return (
    <PublicShell>
      <SignedInRedirect mode="dashboard" />
      <HeroSection />
      <LiveBand />
      <HowSection />
      <LatestJobsSection />
      <CitiesSection />
      <GuidesSection />
      <CtaSection />
    </PublicShell>
  );
}
