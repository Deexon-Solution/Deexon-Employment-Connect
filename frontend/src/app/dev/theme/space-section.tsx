"use client";

import { Avatar, Button, SectionLabel } from "@/components/ui";

const spacing = [
  { label: "4 px", className: "w-1" },
  { label: "8 px", className: "w-2" },
  { label: "16 px", className: "w-4" },
  { label: "24 px", className: "w-6" },
  { label: "32 px", className: "w-8" },
];

/** Use to compare the spacing scale and the kit's intentionally square surfaces. */
export function SpaceSection() {
  return (
    <section className="grid gap-5">
      <SectionLabel index="03" label="Space and corners" />
      <div className="grid gap-5 border border-border bg-surface-raised p-5">
        <div className="grid gap-3">
          {spacing.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="w-12 text-xs text-muted">{item.label}</span>
              <span className={`h-3 bg-ink ${item.className}`} />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
          <div className="grid size-16 place-items-center border border-ink text-xs text-ink">
            Square
          </div>
          <Avatar initials="LO" size={32} alt="Lagos Works Ltd" />
          <Button variant="pill">Pill button</Button>
          <p className="text-sm text-secondary">Panels and fields keep square corners.</p>
        </div>
      </div>
    </section>
  );
}
