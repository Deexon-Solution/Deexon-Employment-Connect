import { apiFor } from "@/services/config";
import * as http from "./http";
import * as mock from "./mock";
import type { EmployerDashboardService } from "./types";

export type * from "./types";

const USE_API = apiFor("employer");
export const getEmployerDashboard: EmployerDashboardService["getEmployerDashboard"] = USE_API
  ? http.getEmployerDashboard
  : mock.getEmployerDashboard;
