import { DAY_MS } from "@/lib/constants";

/**
 * Return an ISO timestamp for a day offset from today so demo data stays current.
 */
export function daysFromNow(days: number) {
  return new Date(Date.now() + days * DAY_MS).toISOString();
}
