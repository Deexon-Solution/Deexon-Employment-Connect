import { apiRequest } from "@/lib/api";
import { employerDashboardSchema } from "@/schemas/employer";
import { employerPath } from "../http";
import type { EmployerDashboardService } from "./types";

export const getEmployerDashboard: EmployerDashboardService["getEmployerDashboard"] = () =>
  apiRequest(employerPath("dashboard"), undefined, employerDashboardSchema);
