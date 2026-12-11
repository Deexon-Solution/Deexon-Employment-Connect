import { EmployerPageHeader } from "@/components/employer/employer-page-header";
import { Note, Stepper } from "@/components/ui";
import type { EmployerProfile } from "@/types";

import { SETUP_STEP_TITLES, SETUP_STEPS } from "./setup-steps";

const STEPPER_LABELS = SETUP_STEPS.map((step, index) => ({
  label: `${index + 1}. ${SETUP_STEP_TITLES[step]}`,
}));

type SetupHeadingProps = {
  /** Supplies the administrator's instructions when submission needs changes. */
  profile: EmployerProfile | null;
  /** Highlights the current one-based step in the progress bar. */
  stepNumber: number;
};

/** Keeps the progress bar horizontal on phones and puts requested changes before the fields. */
export function SetupHeading({ profile, stepNumber }: SetupHeadingProps) {
  return (
    <div className="grid gap-7">
      <EmployerPageHeader eyebrow="Get verified" title="Set up your business" />
      {profile?.verificationStatus === "CHANGES_REQUESTED" && (
        <Note>
          <strong>We need a few changes.</strong>{" "}
          {profile.verificationNote || "Review your details and documents before resubmitting."}
        </Note>
      )}
      <div className="[&_li]:gap-2.5 [&_ol]:auto-cols-fr [&_ol]:grid-flow-col [&_ol]:gap-2">
        <Stepper steps={STEPPER_LABELS} current={stepNumber} />
      </div>
    </div>
  );
}
