"use client";

import { Check } from "lucide-react";

import { Chip, Note } from "@/components/ui";
import { accommodationRows } from "@/lib/vacancy-labels";
import type { Vacancy } from "@/types";

const sectionClass = "border-t border-surface-sunken pt-[14px]";
const headingClass = "mb-2 font-body label-caps text-[11px] font-bold tracking-[.14em] text-ink";

export function VacancySections({
  vacancy,
  reasons = [],
  onReport,
  showNote = true,
}: {
  vacancy: Vacancy;
  reasons?: string[];
  onReport: () => void;
  showNote?: boolean;
}) {
  const rows = accommodationRows(vacancy.accommodation);

  return (
    <>
      <section className={sectionClass}>
        <h3 className={headingClass}>About the role</h3>
        <p className="text-[14px] leading-[1.7] text-secondary">{vacancy.description}</p>
      </section>

      <section className={sectionClass}>
        <h3 className={headingClass}>Skills</h3>
        <div className="flex flex-wrap gap-2">
          {vacancy.skills.map((skill) => (
            <Chip key={skill} variant="outline">
              {skill}
            </Chip>
          ))}
        </div>
      </section>

      {reasons.length > 0 && (
        <section className={sectionClass}>
          <h3 className={headingClass}>Why this matches you</h3>
          <ul className="grid gap-2 text-[14px] text-secondary">
            {reasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={sectionClass}>
        <h3 className={headingClass}>Accommodation</h3>
        {rows.length ? (
          <dl className="grid grid-cols-2 border border-surface-sunken">
            {rows.map((row, index) => (
              <div
                key={row.label}
                className={[
                  "min-w-0 px-3 py-2",
                  index % 2 === 0 && "border-r border-surface-sunken",
                  index < rows.length - 2 && "border-b border-surface-sunken",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <dt className="text-[13px] text-secondary">{row.label}</dt>
                <dd className="mt-0.5 break-words text-[13px] font-semibold">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-[14px] text-secondary">This job does not include accommodation.</p>
        )}
      </section>

      {showNote && (
        <Note>
          <strong>Never pay to apply.</strong> If anyone asks for money for this job, training or
          the room, report the listing.
        </Note>
      )}
      <button
        type="button"
        className="self-start text-[13px] text-danger underline"
        onClick={onReport}
      >
        Report this listing
      </button>
    </>
  );
}
