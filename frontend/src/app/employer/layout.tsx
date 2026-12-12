import type { Metadata } from "next";
import type { ReactNode } from "react";

import { EmployerShell } from "@/components/employer/employer-shell";

/** Keeps the signed-in employer area out of search engine results. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

type EmployerLayoutProps = {
  /** Content for the current employer route. */
  children: ReactNode;
};

/** Applies the same navigation and account gate to every employer route. */
export default function EmployerLayout({ children }: EmployerLayoutProps) {
  return <EmployerShell>{children}</EmployerShell>;
}
