"use client";

import { Button, Note, SectionLabel } from "@/components/ui";
import type { ButtonVariant } from "@/components/ui/button";

const variants: Array<{ value: ButtonVariant; label: string }> = [
  { value: "primary", label: "Primary" },
  { value: "gold", label: "Gold" },
  { value: "outline", label: "Outline" },
  { value: "ghost", label: "Ghost" },
  { value: "danger", label: "Danger" },
  { value: "danger-solid", label: "Danger solid" },
  { value: "pill", label: "Pill" },
  { value: "pill-outline", label: "Pill outline" },
];

/** Use to preview each shared action style and its interaction states. */
export function ButtonsSection() {
  return (
    <section className="grid gap-5">
      <SectionLabel index="04" label="Buttons" />
      <Note>Tab to a button to see the global focus outline. Loading buttons are disabled.</Note>
      <div className="grid gap-4">
        {variants.map(({ value, label }) => (
          <article key={value} className="grid gap-3 border border-border bg-surface-raised p-4">
            <h3 className="label-caps text-ink">{label}</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <Button variant={value}>{label}</Button>
              <Button variant={value} disabled>
                Disabled
              </Button>
              <Button variant={value} loading>
                Loading
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
