import Link from "next/link";

import { EMPLOYER_ROUTES } from "@/components/employer/employer-routes";
import type { EmployerVacancy, PipelineStage } from "@/types";

const STAGE_BLOCK_CLASS_NAME =
  "grid min-h-24 content-start rounded-[20px] border border-border/70 bg-white p-4 shadow-card " +
  "transition-transform hover:-translate-y-0.5";

const STAGE_BLOCKS: Array<{ stage: PipelineStage; label: string }> = [
  { stage: "NEW", label: "New" },
  { stage: "SHORTLISTED", label: "Shortlisted" },
  { stage: "INTERVIEW", label: "Interview" },
  { stage: "OFFER", label: "Offer" },
  { stage: "PLACED", label: "Placed" },
  { stage: "NOT_SELECTED", label: "Not selected" },
];

type JobStageCountsProps = {
  /** Supplies the applicant totals for every pipeline stage. */
  vacancy: EmployerVacancy;
};

/** Links each applicant stage total to its filtered applicants view. */
export function JobStageCounts({ vacancy }: JobStageCountsProps) {
  const jobHref = `${EMPLOYER_ROUTES.jobs}/${encodeURIComponent(vacancy.id)}`;

  return (
    <section aria-label="Applicants by stage" className="grid gap-3">
      <h2 className="label-caps border-b-2 border-border pb-2 text-[11px] font-bold">
        Applicants by stage
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAGE_BLOCKS.map((block) => {
          const count = vacancy.applicantCounts[block.stage];
          return (
            <Link
              key={block.stage}
              href={`${jobHref}/applicants?stage=${block.stage}`}
              prefetch={false}
              aria-label={`${count} applicants at the ${block.label} stage`}
              className={STAGE_BLOCK_CLASS_NAME}
            >
              <span className="font-display text-[34px] leading-none">{count}</span>
              <span className="label-caps mt-2 text-[11px] font-bold">{block.label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
