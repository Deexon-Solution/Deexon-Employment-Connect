import type { ReactNode } from "react";

import { Chip } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { accommodationRows } from "@/lib/vacancy-labels";
import type { EmployerVacancy } from "@/types";

type DetailSectionProps = {
  /** Names the group of read-only job facts. */
  title: string;
  /** Renders the facts inside this section. */
  children: ReactNode;
};

/** Groups read-only job facts under a labelled heading. */
function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <section aria-label={title} className="grid gap-3">
      <h2 className="label-caps border-b-2 border-border pb-2 text-[11px] font-bold">{title}</h2>
      {children}
    </section>
  );
}

type DetailRowProps = {
  /** Labels the stored job value. */
  label: string;
  /** Shows the stored job value. */
  value: string;
};

const ROW_CLASS_NAME =
  "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 " +
  "border-b border-border py-3 text-sm";

/** Shows one stored label and value pair. */
function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className={ROW_CLASS_NAME}>
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}

type JobDetailSectionsProps = {
  /** Supplies every stored fact shown on the job page. */
  vacancy: EmployerVacancy;
};

/** Renders the stored job facts in read-only sections. */
export function JobDetailSections({ vacancy }: JobDetailSectionsProps) {
  return (
    <div className="grid gap-8">
      <DetailSection title="About this job">
        <p className="whitespace-pre-line text-[15px] leading-relaxed">
          {vacancy.description || "—"}
        </p>
      </DetailSection>
      <DetailSection title="Requirements">
        {vacancy.requirements.length ? (
          <ul className="grid list-disc gap-1 pl-5 marker:text-muted">
            {vacancy.requirements.map((requirement) => (
              <li key={requirement} className="text-[15px]">
                {requirement}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-secondary">No requirements saved.</p>
        )}
      </DetailSection>
      <DetailSection title="Skills">
        {vacancy.skills.length ? (
          <div className="flex flex-wrap gap-2">
            {vacancy.skills.map((skill) => (
              <Chip key={skill}>{skill}</Chip>
            ))}
          </div>
        ) : (
          <p className="text-sm text-secondary">No skills saved.</p>
        )}
      </DetailSection>
      <DetailSection title="Job details">
        <dl>
          <DetailRow label="Category" value={vacancy.category || "—"} />
          <DetailRow label="Job type" value={vacancy.jobType} />
          <DetailRow label="Location" value={vacancy.location || "—"} />
          <DetailRow label="Salary terms" value={vacancy.salaryTerms || "—"} />
          <DetailRow label="Closing date" value={formatDate(vacancy.closingDate)} />
          <DetailRow label="Posted" value={formatDate(vacancy.postedDate)} />
          <DetailRow label="Updated" value={formatDate(vacancy.updatedAt)} />
        </dl>
      </DetailSection>
      <DetailSection title="Accommodation">
        {vacancy.accommodation.provided ? (
          <dl>
            {accommodationRows(vacancy.accommodation).map((row) => (
              <DetailRow key={row.label} label={row.label} value={row.value} />
            ))}
          </dl>
        ) : (
          <p className="text-sm text-secondary">No accommodation included with this job.</p>
        )}
      </DetailSection>
    </div>
  );
}
