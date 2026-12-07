"use client";

import { SectionLabel } from "@/components/ui";

/** Use to compare display, interface, body, and script typography in context. */
export function TypeSection() {
  return (
    <section className="grid gap-5">
      <SectionLabel index="02" label="Type" />
      <div className="grid gap-5 border border-border bg-surface-raised p-5">
        <div>
          <p className="label-caps text-muted">Display</p>
          <p className="mt-2 font-display text-5xl uppercase leading-none">DX Connect</p>
        </div>
        <div>
          <p className="label-caps text-muted">Page title</p>
          <p className="mt-2 font-display text-[56px] uppercase leading-[0.9] sm:text-[72px]">
            Find your next role
          </p>
        </div>
        <div>
          <p className="label-caps text-muted">Section</p>
          <p className="mt-2 font-display text-4xl uppercase leading-none">Verified employers</p>
        </div>
        <div>
          <p className="label-caps text-muted">Card title</p>
          <p className="mt-2 font-display text-2xl uppercase leading-none">Frontend Developer</p>
        </div>
        <div>
          <p className="label-caps text-muted">Label</p>
          <p className="mt-2 label-caps text-ink">Lagos · Full-time · Verified</p>
        </div>
        <div>
          <p className="label-caps text-muted">Body</p>
          <p className="mt-2 text-base text-secondary">
            Lagos Works Ltd shares the salary terms and accommodation details before you apply.
          </p>
        </div>
        <div>
          <p className="label-caps text-muted">Small</p>
          <p className="mt-2 text-xs text-muted">Posted 2 days ago · Closes 14 December</p>
        </div>
        <div>
          <p className="label-caps text-muted">Script</p>
          <p className="mt-1 script-accent text-5xl">Made for what comes next</p>
        </div>
      </div>
    </section>
  );
}
