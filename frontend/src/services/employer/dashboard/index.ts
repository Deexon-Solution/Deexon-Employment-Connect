import { USE_MOCKS } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerDashboardService } from "./types";

export type * from "./types";

export const getEmployerDashboard: EmployerDashboardService["getEmployerDashboard"] = USE_MOCKS
  ? mock.getEmployerDashboard
  : http.getEmployerDashboard;
