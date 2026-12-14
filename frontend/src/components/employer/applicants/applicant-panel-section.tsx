import type { ReactNode } from "react";

type ApplicantPanelSectionProps = {
  /** Labels the group in small capitals. */
  title: string;
  /** Supplies the section contents. */
  children: ReactNode;
};

/** Separates applicant details with the ruled headings used in the design. */
export function ApplicantPanelSection({ title, children }: ApplicantPanelSectionProps) {
  return (
    <section className="grid gap-2 border-t border-border pt-4">
      <h3 className="font-body text-[11px] font-bold tracking-[.14em]">{title}</h3>
      {children}
    </section>
  );
}
