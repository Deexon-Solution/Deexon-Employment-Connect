import type { ReactNode } from "react";

import { PageHeader } from "@/components/ui";

type EmployerPageHeaderProps = {
  /** Shows the business name or the current employer workflow. */
  eyebrow: string;
  /** Names the current screen. */
  title: string;
  /** Adds status or actions next to the title on desktop. */
  actions?: ReactNode;
};

/** Uses the kit header with the unruled eyebrow and spacing in the employer designs. */
export function EmployerPageHeader({ eyebrow, title, actions }: EmployerPageHeaderProps) {
  return (
    <div
      className={
        "[&_header]:gap-5 [&_header_.w-14]:hidden [&_.label-caps]:leading-tight " +
        "[&_h1]:mt-3.5 [&_h1]:leading-[.95]"
      }
    >
      <PageHeader eyebrow={eyebrow} title={title} actions={actions} />
    </div>
  );
}
