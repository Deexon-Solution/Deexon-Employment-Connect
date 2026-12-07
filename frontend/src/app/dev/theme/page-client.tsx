"use client";

import { PageHeader } from "@/components/ui";
import { PublicShell } from "@/components/shells";
import { ButtonsSection } from "./buttons-section";
import { ChoicesSection } from "./choices-section";
import { ColourSection } from "./colour-section";
import { FeedbackSection } from "./feedback-section";
import { FieldsSection } from "./fields-section";
import { LayoutSection } from "./layout-section";
import { SpaceSection } from "./space-section";
import { TypeSection } from "./type-section";

/** Use to inspect and exercise the shared DX Connect design system. */
export default function PageClient() {
  return (
    <PublicShell>
      <main className="container-page grid gap-16 py-12 sm:py-16">
        <PageHeader eyebrow="Design system" title="UI kit" />
        <ColourSection />
        <TypeSection />
        <SpaceSection />
        <ButtonsSection />
        <FieldsSection />
        <ChoicesSection />
        <FeedbackSection />
        <LayoutSection />
      </main>
    </PublicShell>
  );
}
