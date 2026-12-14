import type { EmployerInterview } from "@/types";

import { InterviewCard } from "./interview-card";

type InterviewListProps = {
  /** Shows the interviews in the active period tab. */
  interviews: EmployerInterview[];
};

/** Stacks interview cards with enough space for dates and notes. */
export function InterviewList({ interviews }: InterviewListProps) {
  return (
    <div className="grid gap-4">
      {interviews.map((interview) => (
        <InterviewCard key={interview.application.id} interview={interview} />
      ))}
    </div>
  );
}
