"use client";

import { SectionLabel } from "@/components/ui";

const colours = [
  { name: "Paper", token: "background", hex: "#ECEAE4", use: "Page background" },
  { name: "Surface", token: "surface", hex: "#F7F6F2", use: "Fields and notes" },
  { name: "White", token: "white", hex: "#FFFFFF", use: "Dialogs and tables" },
  { name: "Rule", token: "border", hex: "#C9C6BC", use: "Lines on paper" },
  { name: "Ink", token: "ink", hex: "#0B0B0D", use: "Text and controls" },
  { name: "Card", token: "card", hex: "#141416", use: "Dark bands" },
  { name: "Gold", token: "accent", hex: "#D4AF37", use: "Primary emphasis" },
  { name: "Script", token: "script", hex: "#B8921F", use: "Decorative script" },
  { name: "Body grey", token: "text-secondary", hex: "#3A3A3E", use: "Body copy" },
  { name: "Muted", token: "text-muted", hex: "#5E5E63", use: "Hints and meta" },
  { name: "Danger", token: "danger", hex: "#C62828", use: "Errors and alerts" },
  { name: "Success", token: "success", hex: "#0A7F47", use: "Confirmed status" },
];

/** Use to reference the paper, ink, and status palette across the product. */
export function ColourSection() {
  return (
    <section className="grid gap-5">
      <SectionLabel index="01" label="Colour" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {colours.map((colour) => (
          <article key={colour.token} className="border border-border bg-surface-raised p-3">
            <div
              aria-hidden="true"
              className="h-14 border border-border"
              style={{ backgroundColor: `var(--${colour.token})` }}
            />
            <h3 className="mt-3 label-caps text-ink">{colour.name}</h3>
            <p className="mt-1 text-xs text-secondary">{colour.hex}</p>
            <p className="mt-1 text-xs text-muted">{colour.use}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
