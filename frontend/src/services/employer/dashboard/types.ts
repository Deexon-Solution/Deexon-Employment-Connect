import type { EmployerDashboard } from "@/types";

export type EmployerDashboardService = {
  getEmployerDashboard: () => Promise<EmployerDashboard>;
};
