import type { Metadata } from "next";

import { EmployerDashboard } from "@/components/employer/dashboard/employer-dashboard";

/** Names the employer dashboard distinctly from the seeker area. */
export const metadata: Metadata = { title: "Employer dashboard" };

/** Skips instant-navigation validation because the dashboard waits for client auth. */
export const instant = false;

/** Opens the signed-in employer's hiring overview. */
export default function EmployerDashboardPage() {
  return <EmployerDashboard />;
}
